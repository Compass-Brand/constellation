use anyhow::Result;

use constellation_core::types::{CiStatus, PrState, PullRequest};

use super::client::{GitHubClient, GitHubError};

impl GitHubClient {
    /// List open PRs for a specific repo.
    pub async fn list_open_prs(&self, owner: &str, repo: &str) -> Result<Vec<PullRequest>> {
        let client = self.client()?;
        let mut result = Vec::new();
        let mut page: u32 = 1;
        loop {
            let prs = client
                .pulls(owner, repo)
                .list()
                .state(octocrab::params::State::Open)
                .per_page(100)
                .page(page)
                .send()
                .await
                .map_err(|e| GitHubError::Api(e.to_string()))?;

            if prs.items.is_empty() {
                break;
            }

            for pr in prs.items {
                result.push(map_pull_request(pr));
            }

            if prs.next.is_none() {
                break;
            }
            page += 1;
        }

        Ok(result)
    }

    /// Create a new pull request.
    #[allow(clippy::too_many_arguments)]
    pub async fn create_pr(
        &self,
        owner: &str,
        repo: &str,
        title: &str,
        head: &str,
        base: &str,
        body: &str,
        labels: &[String],
    ) -> Result<PullRequest> {
        let client = self.client()?;

        let pr = client
            .pulls(owner, repo)
            .create(title, head, base)
            .body(body)
            .send()
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        // Add labels if any
        if !labels.is_empty() {
            client
                .issues(owner, repo)
                .add_labels(pr.number, labels)
                .await
                .map_err(|e| {
                    GitHubError::Api(format!(
                        "failed to apply labels to PR #{}: {}",
                        pr.number, e
                    ))
                })?;
        }

        let mut mapped = map_pull_request(pr);
        mapped.labels = labels.to_vec();
        Ok(mapped)
    }
}

fn map_pull_request(pr: octocrab::models::pulls::PullRequest) -> PullRequest {
    let author = pr
        .user
        .map(|u| u.login)
        .unwrap_or_else(|| "unknown".to_string());

    let labels: Vec<String> = pr
        .labels
        .unwrap_or_default()
        .iter()
        .map(|l| l.name.clone())
        .collect();

    let created_at = pr.created_at.map(|t| t.to_rfc3339()).unwrap_or_default();
    let updated_at = pr.updated_at.map(|t| t.to_rfc3339()).unwrap_or_default();
    let url = pr.html_url.map(|u| u.to_string()).unwrap_or_default();

    PullRequest {
        number: pr.number,
        title: pr.title.unwrap_or_default(),
        state: PrState::Open,
        author,
        ci_status: CiStatus::None,
        url,
        labels,
        created_at,
        updated_at,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use constellation_core::types::AuthStatus;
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

    fn mock_author_json(login: &str, id: u64) -> serde_json::Value {
        serde_json::json!({
            "login": login,
            "id": id,
            "node_id": format!("U_{id}"),
            "avatar_url": format!("https://avatars.githubusercontent.com/u/{id}"),
            "gravatar_id": "",
            "url": format!("https://api.github.com/users/{login}"),
            "html_url": format!("https://github.com/{login}"),
            "followers_url": format!("https://api.github.com/users/{login}/followers"),
            "following_url": format!("https://api.github.com/users/{login}/following{{/other_user}}"),
            "gists_url": format!("https://api.github.com/users/{login}/gists{{/gist_id}}"),
            "starred_url": format!("https://api.github.com/users/{login}/starred{{/owner}}{{/repo}}"),
            "subscriptions_url": format!("https://api.github.com/users/{login}/subscriptions"),
            "organizations_url": format!("https://api.github.com/users/{login}/orgs"),
            "repos_url": format!("https://api.github.com/users/{login}/repos"),
            "events_url": format!("https://api.github.com/users/{login}/events{{/privacy}}"),
            "received_events_url": format!("https://api.github.com/users/{login}/received_events"),
            "type": "User",
            "site_admin": false
        })
    }

    fn mock_pr_json(
        number: u64,
        title: &str,
        author: &str,
        head_ref: &str,
        base_ref: &str,
    ) -> serde_json::Value {
        serde_json::json!({
            "url": format!("https://api.github.com/repos/test-org/repo-a/pulls/{number}"),
            "id": number * 100,
            "node_id": format!("PR_{number}"),
            "html_url": format!("https://github.com/test-org/repo-a/pull/{number}"),
            "number": number,
            "state": "open",
            "title": title,
            "user": mock_author_json(author, 1),
            "labels": [{ "id": 1, "node_id": "L_1", "name": "constellation", "color": "0075ca", "url": "https://api.github.com/labels/1", "default": false }],
            "created_at": "2025-01-15T10:00:00Z",
            "updated_at": "2025-01-15T12:00:00Z",
            "head": { "ref": head_ref, "sha": "abc123", "label": format!("test-org:{head_ref}") },
            "base": { "ref": base_ref, "sha": "def456", "label": format!("test-org:{base_ref}") }
        })
    }

    #[tokio::test]
    async fn should_list_open_prs_for_repo() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/repos/test-org/repo-a/pulls"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                mock_pr_json(42, "Update dependency", "octocat", "feature", "main")
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let prs = client.list_open_prs("test-org", "repo-a").await.unwrap();

        assert_eq!(prs.len(), 1);
        assert_eq!(prs[0].number, 42);
        assert_eq!(prs[0].title, "Update dependency");
        assert_eq!(prs[0].author, "octocat");
        assert_eq!(prs[0].state, PrState::Open);
        assert!(prs[0].labels.contains(&"constellation".to_string()));
    }

    #[tokio::test]
    async fn should_create_pr_with_correct_params() {
        let server = MockServer::start().await;

        Mock::given(method("POST"))
            .and(path("/repos/test-org/repo-a/pulls"))
            .respond_with(ResponseTemplate::new(201).set_body_json(mock_pr_json(
                99,
                "constellation: update submodule pointer",
                "bot-user",
                "constellation/update",
                "main",
            )))
            .mount(&server)
            .await;

        // Mock add labels
        Mock::given(method("POST"))
            .and(path("/repos/test-org/repo-a/issues/99/labels"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                { "id": 1, "node_id": "L_1", "name": "constellation", "color": "0075ca", "url": "https://api.github.com/labels/1", "default": false }
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let pr = client
            .create_pr(
                "test-org",
                "repo-a",
                "constellation: update submodule pointer",
                "constellation/update",
                "main",
                "Auto-created by Constellation",
                &["constellation".to_string()],
            )
            .await
            .unwrap();

        assert_eq!(pr.number, 99);
        assert_eq!(pr.title, "constellation: update submodule pointer");
        assert_eq!(pr.state, PrState::Open);
    }

    #[tokio::test]
    async fn should_fail_create_pr_when_label_assignment_fails() {
        let server = MockServer::start().await;

        Mock::given(method("POST"))
            .and(path("/repos/test-org/repo-a/pulls"))
            .respond_with(ResponseTemplate::new(201).set_body_json(mock_pr_json(
                100,
                "constellation: update submodule pointer",
                "bot-user",
                "constellation/update",
                "main",
            )))
            .mount(&server)
            .await;

        Mock::given(method("POST"))
            .and(path("/repos/test-org/repo-a/issues/100/labels"))
            .respond_with(ResponseTemplate::new(500).set_body_json(serde_json::json!({
                "message": "Internal Server Error"
            })))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let result = client
            .create_pr(
                "test-org",
                "repo-a",
                "constellation: update submodule pointer",
                "constellation/update",
                "main",
                "Auto-created by Constellation",
                &["constellation".to_string()],
            )
            .await;

        assert!(result.is_err());
    }
}
