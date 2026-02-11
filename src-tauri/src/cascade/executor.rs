use anyhow::Result;

use crate::types::{
    CascadePath, CascadePreview, CascadeResult, CreatedPr, OperationStatus,
    PullRequest,
};

/// Trait for creating PRs, allowing mocking in tests.
#[allow(async_fn_in_trait)]
pub trait PrCreator {
    async fn create_cascade_pr(
        &self,
        path: &CascadePath,
        labels: &[String],
    ) -> Result<PullRequest>;
}

/// Executes cascade PRs for each hop in the cascade paths.
pub struct CascadeExecutor;

impl CascadeExecutor {
    /// Execute a cascade, creating PRs for each path.
    /// Returns partial results on failure.
    pub async fn execute<C: PrCreator>(
        preview: &CascadePreview,
        creator: &C,
        labels: &[String],
    ) -> CascadeResult {
        let mut created_prs = Vec::new();
        let mut last_error: Option<String> = None;

        for path in &preview.paths {
            match creator.create_cascade_pr(path, labels).await {
                Ok(pr) => {
                    created_prs.push(CreatedPr {
                        repo: path.to_repo.clone(),
                        pr_number: pr.number,
                        pr_url: pr.url,
                    });
                }
                Err(e) => {
                    last_error = Some(e.to_string());
                    // Continue to create remaining PRs (partial failure)
                }
            }
        }

        let status = if last_error.is_some() && !created_prs.is_empty() {
            OperationStatus::Partial
        } else if last_error.is_some() {
            OperationStatus::Failed
        } else {
            OperationStatus::Success
        };

        CascadeResult {
            cascade_id: preview.cascade_id.clone(),
            created_prs,
            status,
            error: last_error,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{CiStatus, PrState};
    use std::sync::atomic::{AtomicU64, Ordering};

    struct MockPrCreator {
        counter: AtomicU64,
        fail_on_repo: Option<String>,
    }

    impl MockPrCreator {
        fn new() -> Self {
            Self {
                counter: AtomicU64::new(1),
                fail_on_repo: None,
            }
        }

        fn failing_on(repo: &str) -> Self {
            Self {
                counter: AtomicU64::new(1),
                fail_on_repo: Some(repo.to_string()),
            }
        }
    }

    impl PrCreator for MockPrCreator {
        async fn create_cascade_pr(
            &self,
            path: &CascadePath,
            _labels: &[String],
        ) -> Result<PullRequest> {
            if self
                .fail_on_repo
                .as_ref()
                .is_some_and(|r| *r == path.to_repo)
            {
                anyhow::bail!("mock failure for {}", path.to_repo);
            }

            let num = self.counter.fetch_add(1, Ordering::Relaxed);
            Ok(PullRequest {
                number: num,
                title: path.pr_title.clone(),
                state: PrState::Open,
                author: "bot".to_string(),
                ci_status: CiStatus::None,
                url: format!(
                    "https://github.com/org/{}/pull/{}",
                    path.to_repo, num
                ),
                labels: Vec::new(),
                created_at: String::new(),
                updated_at: String::new(),
            })
        }
    }

    fn make_preview(paths: Vec<CascadePath>) -> CascadePreview {
        CascadePreview {
            cascade_id: "test-cascade-1".to_string(),
            trigger_repo: "core".to_string(),
            total_prs: paths.len() as u32,
            paths,
        }
    }

    fn make_path(from: &str, to: &str) -> CascadePath {
        CascadePath {
            from_repo: from.to_string(),
            to_repo: to.to_string(),
            branch_name: format!("constellation/update-{from}-in-{to}"),
            pr_title: format!("chore: update {from} submodule pointer"),
        }
    }

    #[tokio::test]
    async fn should_execute_linear_cascade() {
        let preview = make_preview(vec![
            make_path("core", "app"),
            make_path("app", "deploy"),
        ]);

        let creator = MockPrCreator::new();
        let result = CascadeExecutor::execute(
            &preview,
            &creator,
            &["constellation".to_string()],
        )
        .await;

        assert_eq!(result.status, OperationStatus::Success);
        assert_eq!(result.created_prs.len(), 2);
        assert!(result.error.is_none());
        assert_eq!(result.created_prs[0].repo, "app");
        assert_eq!(result.created_prs[1].repo, "deploy");
    }

    #[tokio::test]
    async fn should_handle_partial_failure() {
        let preview = make_preview(vec![
            make_path("core", "app"),
            make_path("core", "failing-repo"),
            make_path("core", "other"),
        ]);

        let creator = MockPrCreator::failing_on("failing-repo");
        let result = CascadeExecutor::execute(
            &preview,
            &creator,
            &["constellation".to_string()],
        )
        .await;

        assert_eq!(result.status, OperationStatus::Partial);
        assert_eq!(result.created_prs.len(), 2);
        assert!(result.error.is_some());
        assert!(result.error.unwrap().contains("failing-repo"));
    }

    #[tokio::test]
    async fn should_report_full_failure() {
        let preview = make_preview(vec![make_path("core", "failing-repo")]);

        let creator = MockPrCreator::failing_on("failing-repo");
        let result = CascadeExecutor::execute(
            &preview,
            &creator,
            &["constellation".to_string()],
        )
        .await;

        assert_eq!(result.status, OperationStatus::Failed);
        assert!(result.created_prs.is_empty());
        assert!(result.error.is_some());
    }
}
