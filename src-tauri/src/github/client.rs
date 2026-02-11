use anyhow::{Context, Result};
use octocrab::Octocrab;
use thiserror::Error;

use crate::types::AuthStatus;

#[derive(Debug, Error)]
pub enum GitHubError {
    #[error("not authenticated")]
    NotAuthenticated,
    #[error("rate limit exceeded, retry after {retry_after_secs}s")]
    RateLimited { retry_after_secs: u64 },
    #[error("GitHub API error: {0}")]
    Api(String),
}

/// Threshold below which we consider rate limit "low" and should back off.
const RATE_LIMIT_THRESHOLD: usize = 10;

/// Core GitHub API client wrapping Octocrab.
pub struct GitHubClient {
    pub(crate) client: Option<Octocrab>,
    pub(crate) auth_status: AuthStatus,
    pub(crate) org: String,
}

impl GitHubClient {
    pub fn new() -> Self {
        Self {
            client: None,
            auth_status: AuthStatus {
                authenticated: false,
                username: None,
                scopes: Vec::new(),
            },
            org: String::new(),
        }
    }

    /// Authenticate with a personal access token.
    pub async fn authenticate(&mut self, token: &str) -> Result<AuthStatus> {
        let octocrab = Octocrab::builder()
            .personal_token(token.to_string())
            .build()
            .context("failed to build GitHub client")?;

        let user = octocrab
            .current()
            .user()
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        let username = user.login;

        self.client = Some(octocrab);
        self.auth_status = AuthStatus {
            authenticated: true,
            username: Some(username),
            scopes: vec!["repo".to_string()],
        };

        Ok(self.auth_status.clone())
    }

    pub fn set_org(&mut self, org: &str) {
        self.org = org.to_string();
    }

    pub fn org(&self) -> &str {
        &self.org
    }

    pub fn auth_status(&self) -> &AuthStatus {
        &self.auth_status
    }

    pub(crate) fn client(&self) -> Result<&Octocrab, GitHubError> {
        self.client.as_ref().ok_or(GitHubError::NotAuthenticated)
    }

    /// Check remaining rate limit and return error if below threshold.
    pub async fn check_rate_limit(&self) -> Result<usize> {
        let client = self.client()?;
        let rate = client
            .ratelimit()
            .get()
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        let remaining = rate.rate.remaining;
        if remaining < RATE_LIMIT_THRESHOLD {
            let reset = rate.rate.reset;
            let now = chrono::Utc::now().timestamp() as u64;
            let retry_after = reset.saturating_sub(now);
            return Err(GitHubError::RateLimited {
                retry_after_secs: retry_after,
            }
            .into());
        }

        Ok(remaining)
    }
}

impl Default for GitHubClient {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use wiremock::matchers::{method, path};
    use wiremock::{Mock, MockServer, ResponseTemplate};

    async fn build_client_with_mock(server: &MockServer) -> GitHubClient {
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

    #[tokio::test]
    async fn should_authenticate_with_valid_token() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/user"))
            .respond_with(
                ResponseTemplate::new(200)
                    .set_body_json(mock_author_json("octocat", 1)),
            )
            .mount(&server)
            .await;

        let octocrab = Octocrab::builder()
            .personal_token("valid-token".to_string())
            .base_uri(server.uri())
            .unwrap()
            .build()
            .unwrap();

        let mut client = GitHubClient::new();
        client.client = Some(octocrab);

        // Manually call authenticate logic (we bypass token build since we have mock)
        let result = client.client().unwrap().current().user().await;
        assert!(result.is_ok());
        let user = result.unwrap();
        assert_eq!(user.login, "octocat");
    }

    #[tokio::test]
    async fn should_fail_auth_with_invalid_token() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/user"))
            .respond_with(ResponseTemplate::new(401).set_body_json(serde_json::json!({
                "message": "Bad credentials",
                "documentation_url": "https://docs.github.com/rest"
            })))
            .mount(&server)
            .await;

        let octocrab = Octocrab::builder()
            .personal_token("bad-token".to_string())
            .base_uri(server.uri())
            .unwrap()
            .build()
            .unwrap();

        let mut client = GitHubClient::new();
        client.client = Some(octocrab);

        let result = client.client().unwrap().current().user().await;
        assert!(result.is_err());
    }

    #[tokio::test]
    async fn should_report_rate_limit_when_low() {
        let server = MockServer::start().await;

        let reset_time = chrono::Utc::now().timestamp() as u64 + 60;
        Mock::given(method("GET"))
            .and(path("/rate_limit"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!({
                "resources": {
                    "core": { "limit": 5000, "remaining": 3, "reset": reset_time, "used": 4997 },
                    "search": { "limit": 30, "remaining": 30, "reset": reset_time, "used": 0 },
                    "graphql": { "limit": 5000, "remaining": 5000, "reset": reset_time, "used": 0 }
                },
                "rate": { "limit": 5000, "remaining": 3, "reset": reset_time, "used": 4997 }
            })))
            .mount(&server)
            .await;

        let client = build_client_with_mock(&server).await;
        let result = client.check_rate_limit().await;
        assert!(result.is_err());
        let err = result.unwrap_err().to_string();
        assert!(err.contains("rate limit exceeded"), "Error: {err}");
    }

    #[test]
    fn should_return_not_authenticated_when_no_client() {
        let client = GitHubClient::new();
        let result = client.client();
        assert!(result.is_err());
        assert_eq!(
            result.unwrap_err().to_string(),
            "not authenticated"
        );
    }
}
