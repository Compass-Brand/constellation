use anyhow::Result;
use octocrab::params::repos::Commitish;

use constellation_core::types::{CiStatus, RepoNode, RepoStatus};

use super::client::{GitHubClient, GitHubError};

impl GitHubClient {
    /// List all repos in the configured org.
    pub async fn list_org_repos(&self) -> Result<Vec<RepoNode>> {
        let client = self.client()?;
        let org = self.org();

        let mut all_repos = Vec::new();
        let mut page: u32 = 1;

        loop {
            let repos = client
                .orgs(org)
                .list_repos()
                .per_page(100)
                .page(page)
                .send()
                .await
                .map_err(|e| GitHubError::Api(e.to_string()))?;

            if repos.items.is_empty() {
                break;
            }

            for repo in &repos.items {
                let name = repo.name.clone();
                let full_name = repo.full_name.clone().unwrap_or_default();
                let default_branch = repo
                    .default_branch
                    .clone()
                    .unwrap_or_else(|| "main".to_string());

                all_repos.push(RepoNode {
                    name,
                    full_name,
                    status: RepoStatus::UpToDate,
                    default_branch,
                    tags: Vec::new(),
                    local_path: None,
                });
            }

            if repos.next.is_none() {
                break;
            }
            page += 1;
        }

        Ok(all_repos)
    }

    /// Get CI status (check runs) for the default branch of a repo.
    pub async fn get_ci_status(&self, owner: &str, repo: &str, git_ref: &str) -> Result<CiStatus> {
        let client = self.client()?;

        let checks = client
            .checks(owner, repo)
            .list_check_runs_for_git_ref(Commitish(git_ref.to_string()))
            .send()
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        if checks.check_runs.is_empty() {
            return Ok(CiStatus::None);
        }

        // A check run without a conclusion is still in progress
        let has_pending = checks.check_runs.iter().any(|c| c.conclusion.is_none());
        let all_success = checks
            .check_runs
            .iter()
            .all(|c| c.conclusion.as_deref() == Some("success"));

        if has_pending {
            Ok(CiStatus::Pending)
        } else if all_success {
            Ok(CiStatus::Passing)
        } else {
            Ok(CiStatus::Failing)
        }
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

    fn mock_repo_json(
        base_url: &str,
        org: &str,
        name: &str,
        id: u64,
        default_branch: &str,
    ) -> serde_json::Value {
        serde_json::json!({
            "id": id,
            "node_id": format!("R_{id}"),
            "name": name,
            "full_name": format!("{org}/{name}"),
            "private": false,
            "owner": mock_author_json(org, 100),
            "html_url": format!("https://github.com/{org}/{name}"),
            "url": format!("{base_url}/repos/{org}/{name}"),
            "default_branch": default_branch
        })
    }

    fn check_run_json(id: u64, name: &str, conclusion: Option<&str>) -> serde_json::Value {
        let mut cr = serde_json::json!({
            "id": id,
            "node_id": format!("CR_{id}"),
            "name": name,
            "head_sha": "abc123",
            "url": format!("https://api.github.com/repos/test-org/repo-a/check-runs/{id}"),
            "html_url": format!("https://github.com/test-org/repo-a/runs/{id}"),
            "output": {
                "title": name,
                "summary": "",
                "text": null,
                "annotations_count": 0,
                "annotations_url": ""
            },
            "pull_requests": []
        });
        if let Some(c) = conclusion {
            cr["conclusion"] = serde_json::Value::String(c.to_string());
        }
        cr
    }

    #[tokio::test]
    async fn should_list_org_repos() {
        let server = MockServer::start().await;
        let base = server.uri();

        Mock::given(method("GET"))
            .and(path("/orgs/test-org/repos"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
                mock_repo_json(&base, "test-org", "repo-a", 1, "main"),
                mock_repo_json(&base, "test-org", "repo-b", 2, "develop")
            ])))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let repos = client.list_org_repos().await.unwrap();

        assert_eq!(repos.len(), 2);
        assert_eq!(repos[0].name, "repo-a");
        assert_eq!(repos[0].full_name, "test-org/repo-a");
        assert_eq!(repos[0].default_branch, "main");
        assert_eq!(repos[1].name, "repo-b");
        assert_eq!(repos[1].default_branch, "develop");
    }

    #[tokio::test]
    async fn should_get_ci_status_passing() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/repos/test-org/repo-a/commits/main/check-runs"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!({
                "total_count": 1,
                "check_runs": [check_run_json(1, "build", Some("success"))]
            })))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let status = client
            .get_ci_status("test-org", "repo-a", "main")
            .await
            .unwrap();

        assert_eq!(status, CiStatus::Passing);
    }

    #[tokio::test]
    async fn should_get_ci_status_failing() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/repos/test-org/repo-a/commits/main/check-runs"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!({
                "total_count": 2,
                "check_runs": [
                    check_run_json(1, "build", Some("success")),
                    check_run_json(2, "lint", Some("failure"))
                ]
            })))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let status = client
            .get_ci_status("test-org", "repo-a", "main")
            .await
            .unwrap();

        assert_eq!(status, CiStatus::Failing);
    }

    #[tokio::test]
    async fn should_get_ci_status_none_when_no_checks() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/repos/test-org/repo-a/commits/main/check-runs"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!({
                "total_count": 0,
                "check_runs": []
            })))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let status = client
            .get_ci_status("test-org", "repo-a", "main")
            .await
            .unwrap();

        assert_eq!(status, CiStatus::None);
    }

    #[tokio::test]
    async fn should_get_ci_status_failing_for_non_success_conclusions() {
        let server = MockServer::start().await;

        Mock::given(method("GET"))
            .and(path("/repos/test-org/repo-a/commits/main/check-runs"))
            .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!({
                "total_count": 1,
                "check_runs": [check_run_json(1, "build", Some("cancelled"))]
            })))
            .mount(&server)
            .await;

        let client = build_client(&server).await;
        let status = client
            .get_ci_status("test-org", "repo-a", "main")
            .await
            .unwrap();

        assert_eq!(status, CiStatus::Failing);
    }
}
