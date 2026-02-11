use anyhow::Result;

use crate::types::{Event, EventType};

use super::client::{GitHubClient, GitHubError};

impl GitHubClient {
    /// Poll org events from GitHub and map to internal Event type.
    /// Filters to relevant event types and optionally by repo names.
    pub async fn poll_org_events(
        &self,
        repo_filter: Option<&[String]>,
    ) -> Result<Vec<Event>> {
        let client = self.client()?;
        let org = self.org();

        let route = format!("/orgs/{org}/events?per_page=100");
        let response: Vec<serde_json::Value> = client
            .get(route, None::<&()>)
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        let mut events = Vec::new();

        for raw in &response {
            if let Some(event) = map_github_event(raw) {
                let dominated_by_filter = repo_filter
                    .is_some_and(|repos| !repos.contains(&event.repo_name));
                if dominated_by_filter {
                    continue;
                }
                events.push(event);
            }
        }

        Ok(events)
    }
}

/// Map a raw GitHub event JSON to our internal Event type.
fn map_github_event(raw: &serde_json::Value) -> Option<Event> {
    let event_type_str = raw.get("type")?.as_str()?;
    let repo_name = raw
        .get("repo")?
        .get("name")?
        .as_str()?
        .to_string();

    // Extract just the repo name (strip org prefix)
    let short_name = repo_name
        .split('/')
        .last()
        .unwrap_or(&repo_name)
        .to_string();

    let id = raw.get("id")?.as_str()?.to_string();
    let created_at = raw.get("created_at")?.as_str()?.to_string();

    let (event_type, description) = match event_type_str {
        "PushEvent" => {
            let commits = raw
                .get("payload")?
                .get("commits")?
                .as_array()?
                .len();
            (
                EventType::Push,
                format!("{commits} commit(s) pushed"),
            )
        }
        "PullRequestEvent" => {
            let action = raw.get("payload")?.get("action")?.as_str()?;
            let pr_title = raw
                .get("payload")?
                .get("pull_request")?
                .get("title")?
                .as_str()?
                .to_string();

            match action {
                "opened" => (
                    EventType::PrOpened,
                    format!("PR opened: {pr_title}"),
                ),
                "closed" => {
                    let merged = raw
                        .get("payload")?
                        .get("pull_request")?
                        .get("merged")?
                        .as_bool()?;

                    if merged {
                        (
                            EventType::PrMerged,
                            format!("PR merged: {pr_title}"),
                        )
                    } else {
                        (
                            EventType::PrClosed,
                            format!("PR closed: {pr_title}"),
                        )
                    }
                }
                _ => return None,
            }
        }
        "CheckRunEvent" | "StatusEvent" => {
            let conclusion = raw
                .get("payload")
                .and_then(|p| p.get("check_run"))
                .and_then(|cr| cr.get("conclusion"))
                .and_then(|c| c.as_str())
                .unwrap_or("unknown");

            match conclusion {
                "success" => (EventType::CiPass, "CI passed".to_string()),
                "failure" => (EventType::CiFail, "CI failed".to_string()),
                _ => return None,
            }
        }
        _ => return None,
    };

    Some(Event {
        id,
        event_type,
        repo_name: short_name,
        description,
        url: None,
        timestamp: created_at,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::AuthStatus;
    use octocrab::Octocrab;
    use wiremock::matchers::{method, path};
    use wiremock::{Mock, MockServer, ResponseTemplate};

    async fn build_client(server: &MockServer) -> GitHubClient {
        let octocrab = Octocrab::builder()
            .personal_token("test-token".to_string())
            .base_uri(server.uri())
            .unwrap()
            .build()
            .unwrap();

        GitHubClient {
            client: Some(octocrab),
            auth_status: AuthStatus {
                authenticated: true,
                username: Some("test-user".to_string()),
                scopes: vec!["repo".to_string()],
            },
            org: "test-org".to_string(),
        }
    }

    #[tokio::test]
    async fn should_poll_push_events() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "evt-1",
                    "type": "PushEvent",
                    "repo": { "id": 1, "name": "test-org/repo-a" },
                    "payload": {
                        "commits": [
                            { "sha": "abc", "message": "fix bug" },
                            { "sha": "def", "message": "add feature" }
                        ]
                    },
                    "created_at": "2025-01-20T10:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let events = client.poll_org_events(None).await.unwrap();

        assert_eq!(events.len(), 1);
        assert_eq!(events[0].event_type, EventType::Push);
        assert_eq!(events[0].repo_name, "repo-a");
        assert!(events[0].description.contains("2 commit(s)"));
    }

    #[tokio::test]
    async fn should_poll_pr_events() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "evt-2",
                    "type": "PullRequestEvent",
                    "repo": { "id": 1, "name": "test-org/repo-b" },
                    "payload": {
                        "action": "opened",
                        "pull_request": {
                            "title": "Add feature X",
                            "merged": false
                        }
                    },
                    "created_at": "2025-01-20T11:00:00Z"
                },
                {
                    "id": "evt-3",
                    "type": "PullRequestEvent",
                    "repo": { "id": 1, "name": "test-org/repo-b" },
                    "payload": {
                        "action": "closed",
                        "pull_request": {
                            "title": "Fix bug Y",
                            "merged": true
                        }
                    },
                    "created_at": "2025-01-20T12:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let events = client.poll_org_events(None).await.unwrap();

        assert_eq!(events.len(), 2);
        assert_eq!(events[0].event_type, EventType::PrOpened);
        assert!(events[0].description.contains("Add feature X"));
        assert_eq!(events[1].event_type, EventType::PrMerged);
        assert!(events[1].description.contains("Fix bug Y"));
    }

    #[tokio::test]
    async fn should_filter_events_by_repo() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "evt-4",
                    "type": "PushEvent",
                    "repo": { "id": 1, "name": "test-org/repo-a" },
                    "payload": { "commits": [{ "sha": "abc", "message": "x" }] },
                    "created_at": "2025-01-20T10:00:00Z"
                },
                {
                    "id": "evt-5",
                    "type": "PushEvent",
                    "repo": { "id": 2, "name": "test-org/repo-b" },
                    "payload": { "commits": [{ "sha": "def", "message": "y" }] },
                    "created_at": "2025-01-20T11:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let filter = vec!["repo-a".to_string()];
        let events = client.poll_org_events(Some(&filter)).await.unwrap();

        assert_eq!(events.len(), 1);
        assert_eq!(events[0].repo_name, "repo-a");
    }

    #[test]
    fn should_map_push_event() {
        let raw = serde_json::json!({
            "id": "1",
            "type": "PushEvent",
            "repo": { "id": 1, "name": "org/my-repo" },
            "payload": {
                "commits": [{ "sha": "abc", "message": "fix" }]
            },
            "created_at": "2025-01-20T10:00:00Z"
        });

        let event = map_github_event(&raw).unwrap();
        assert_eq!(event.event_type, EventType::Push);
        assert_eq!(event.repo_name, "my-repo");
        assert!(event.description.contains("1 commit(s)"));
    }

    #[test]
    fn should_map_pr_merged_event() {
        let raw = serde_json::json!({
            "id": "2",
            "type": "PullRequestEvent",
            "repo": { "id": 1, "name": "org/my-repo" },
            "payload": {
                "action": "closed",
                "pull_request": {
                    "title": "My PR",
                    "merged": true
                }
            },
            "created_at": "2025-01-20T10:00:00Z"
        });

        let event = map_github_event(&raw).unwrap();
        assert_eq!(event.event_type, EventType::PrMerged);
        assert!(event.description.contains("My PR"));
    }

    #[test]
    fn should_ignore_unknown_event_types() {
        let raw = serde_json::json!({
            "id": "3",
            "type": "ForkEvent",
            "repo": { "id": 1, "name": "org/my-repo" },
            "payload": {},
            "created_at": "2025-01-20T10:00:00Z"
        });

        let event = map_github_event(&raw);
        assert!(event.is_none());
    }
}
