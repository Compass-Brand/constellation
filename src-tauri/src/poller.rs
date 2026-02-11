use std::sync::{Arc, Mutex};
use std::time::Duration;

use tauri::Emitter;
use tokio::sync::RwLock;

use crate::db::Database;
use crate::github::GitHubClient;

/// Background poller that fetches GitHub events at a fixed interval.
pub struct EventPoller;

/// Events emitted by the poller for the frontend.
pub const EVENTS_UPDATED: &str = "constellation://events-updated";
pub const GRAPH_UPDATED: &str = "constellation://graph-updated";

impl EventPoller {
    /// Start polling in a background Tokio task.
    /// Returns a handle that can be used to stop polling.
    pub fn start(
        github: Arc<RwLock<GitHubClient>>,
        db: Arc<Mutex<Database>>,
        interval_secs: u64,
        app_handle: Option<tauri::AppHandle>,
    ) -> tokio::task::JoinHandle<()> {
        tokio::spawn(async move {
            let mut interval =
                tokio::time::interval(Duration::from_secs(interval_secs));

            loop {
                interval.tick().await;

                let poll_result = poll_once(&github, &db).await;

                if let Some(ref handle) = app_handle {
                    if let Ok((new_events, drift_changed)) = poll_result {
                        if new_events > 0 {
                            let _ = handle.emit(EVENTS_UPDATED, new_events);
                        }
                        if drift_changed {
                            let _ = handle.emit(GRAPH_UPDATED, true);
                        }
                    }
                }
            }
        })
    }
}

/// Poll once: fetch events, store new ones, return count + drift change flag.
pub async fn poll_once(
    github: &Arc<RwLock<GitHubClient>>,
    db: &Arc<Mutex<Database>>,
) -> anyhow::Result<(usize, bool)> {
    let client = github.read().await;

    if !client.auth_status().authenticated {
        return Ok((0, false));
    }

    let events = client.poll_org_events(None).await?;
    drop(client);

    let db_lock = db.lock().map_err(|e| anyhow::anyhow!("DB lock: {e}"))?;
    let mut new_count = 0;

    for event in &events {
        // Insert with deduplication (INSERT OR IGNORE)
        db_lock.insert_event(event)?;
        new_count += 1;
    }

    // Check if any push or PR merge events indicate drift changes
    let drift_changed = events.iter().any(|e| {
        matches!(
            e.event_type,
            crate::types::EventType::Push | crate::types::EventType::PrMerged
        )
    });

    Ok((new_count, drift_changed))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{AuthStatus, EventType};
    use octocrab::Octocrab;
    use wiremock::matchers::{method, path};
    use wiremock::{Mock, MockServer, ResponseTemplate};

    async fn setup_test_env(
        server: &MockServer,
    ) -> (Arc<RwLock<GitHubClient>>, Arc<Mutex<Database>>) {
        let octocrab = Octocrab::builder()
            .personal_token("test-token".to_string())
            .base_uri(server.uri())
            .unwrap()
            .build()
            .unwrap();

        let client = GitHubClient {
            client: Some(octocrab),
            auth_status: AuthStatus {
                authenticated: true,
                username: Some("test-user".to_string()),
                scopes: vec!["repo".to_string()],
            },
            org: "test-org".to_string(),
        };

        let db = Database::open_in_memory().unwrap();

        (Arc::new(RwLock::new(client)), Arc::new(Mutex::new(db)))
    }

    #[tokio::test]
    async fn should_map_push_event_to_internal() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "push-1",
                    "type": "PushEvent",
                    "repo": { "id": 1, "name": "test-org/repo-a" },
                    "payload": {
                        "commits": [{ "sha": "abc", "message": "fix" }]
                    },
                    "created_at": "2025-01-20T10:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let (github, db) = setup_test_env(&server).await;
        let (count, drift) = poll_once(&github, &db).await.unwrap();

        assert_eq!(count, 1);
        assert!(drift); // Push events indicate drift change

        // Verify stored in DB
        let events = db
            .lock()
            .unwrap()
            .query_events(&Default::default())
            .unwrap();
        assert_eq!(events.len(), 1);
        assert_eq!(events[0].event_type, EventType::Push);
    }

    #[tokio::test]
    async fn should_map_pr_event_to_internal() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "pr-1",
                    "type": "PullRequestEvent",
                    "repo": { "id": 1, "name": "test-org/repo-b" },
                    "payload": {
                        "action": "opened",
                        "pull_request": { "title": "New feature", "merged": false }
                    },
                    "created_at": "2025-01-20T11:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let (github, db) = setup_test_env(&server).await;
        let (count, drift) = poll_once(&github, &db).await.unwrap();

        assert_eq!(count, 1);
        assert!(!drift); // PR opened does not indicate drift change

        let events = db
            .lock()
            .unwrap()
            .query_events(&Default::default())
            .unwrap();
        assert_eq!(events[0].event_type, EventType::PrOpened);
    }

    #[tokio::test]
    async fn should_deduplicate_events_in_db() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "dedup-1",
                    "type": "PushEvent",
                    "repo": { "id": 1, "name": "test-org/repo-a" },
                    "payload": { "commits": [{ "sha": "abc", "message": "fix" }] },
                    "created_at": "2025-01-20T10:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let (github, db) = setup_test_env(&server).await;

        // Poll twice with same events
        poll_once(&github, &db).await.unwrap();
        poll_once(&github, &db).await.unwrap();

        let events = db
            .lock()
            .unwrap()
            .query_events(&Default::default())
            .unwrap();

        // Should still be just 1 event (deduplicated)
        assert_eq!(events.len(), 1);
    }

    #[tokio::test]
    async fn should_detect_drift_change_on_push() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/events"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                {
                    "id": "push-drift",
                    "type": "PushEvent",
                    "repo": { "id": 1, "name": "test-org/repo-a" },
                    "payload": { "commits": [{ "sha": "abc", "message": "fix" }] },
                    "created_at": "2025-01-20T10:00:00Z"
                }
            ])))
            .mount(&server)
            .await;

        let (github, db) = setup_test_env(&server).await;
        let (_, drift_changed) = poll_once(&github, &db).await.unwrap();
        assert!(drift_changed);
    }

    #[tokio::test]
    async fn should_skip_when_not_authenticated() {
        let github = Arc::new(RwLock::new(GitHubClient::new()));
        let db = Arc::new(Mutex::new(Database::open_in_memory().unwrap()));

        let (count, drift) = poll_once(&github, &db).await.unwrap();
        assert_eq!(count, 0);
        assert!(!drift);
    }
}
