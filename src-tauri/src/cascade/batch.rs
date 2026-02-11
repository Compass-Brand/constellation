use anyhow::Result;

use crate::graph::GraphBuilder;
use crate::types::{
    BatchPreview, BatchResult, CascadePath, CreatedPr, DependencyEdge,
    OperationStatus, RepoNode,
};

use super::executor::PrCreator;

/// Builds batch promotion previews and executes them in dependency order.
pub struct BatchPromotion;

impl BatchPromotion {
    /// Compute batch promotion preview for the given drifted repos.
    /// Returns promotions ordered by topological sort (dependencies first).
    pub fn preview(
        drifted_repos: &[String],
        nodes: &[RepoNode],
        edges: &[DependencyEdge],
        branch_prefix: &str,
    ) -> Result<BatchPreview> {
        let batch_id = uuid::Uuid::new_v4().to_string();

        // Get topological order for just the drifted repos
        let relevant_nodes: Vec<RepoNode> = nodes
            .iter()
            .filter(|n| drifted_repos.contains(&n.name))
            .cloned()
            .collect();

        let relevant_edges: Vec<DependencyEdge> = edges
            .iter()
            .filter(|e| {
                drifted_repos.contains(&e.from_repo)
                    && drifted_repos.contains(&e.to_repo)
            })
            .cloned()
            .collect();

        let merge_order =
            GraphBuilder::topological_sort(&relevant_nodes, &relevant_edges)?;

        // Build promotion paths for stale edges involving drifted repos
        let mut promotions = Vec::new();
        for edge in edges {
            if !edge.is_stale || !drifted_repos.contains(&edge.from_repo) {
                continue;
            }

            let branch_name = format!(
                "{branch_prefix}batch-update-{}-in-{}",
                edge.to_repo, edge.from_repo
            );
            let pr_title = format!(
                "chore: update {} submodule pointer",
                edge.to_repo
            );

            promotions.push(CascadePath {
                from_repo: edge.to_repo.clone(),
                to_repo: edge.from_repo.clone(),
                branch_name,
                pr_title,
            });
        }

        let total_prs = promotions.len() as u32;

        Ok(BatchPreview {
            batch_id,
            promotions,
            merge_order,
            total_prs,
        })
    }

    /// Execute batch promotions in dependency order.
    pub async fn execute<C: PrCreator>(
        preview: &BatchPreview,
        creator: &C,
        labels: &[String],
    ) -> BatchResult {
        let mut created_prs = Vec::new();
        let mut last_error: Option<String> = None;

        // Execute in merge_order: process each repo's promotions in order
        for repo_name in &preview.merge_order {
            let repo_promotions: Vec<&CascadePath> = preview
                .promotions
                .iter()
                .filter(|p| p.to_repo == *repo_name)
                .collect();

            for path in repo_promotions {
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
                    }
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

        BatchResult {
            batch_id: preview.batch_id.clone(),
            created_prs,
            status,
            error: last_error,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{CiStatus, DepType, PrState, PullRequest, RepoStatus};
    use std::sync::atomic::{AtomicU64, Ordering};

    fn make_node(name: &str) -> RepoNode {
        RepoNode {
            name: name.to_string(),
            full_name: format!("org/{name}"),
            status: RepoStatus::UpToDate,
            default_branch: "main".to_string(),
            tags: Vec::new(),
            local_path: None,
        }
    }

    fn make_edge(from: &str, to: &str, stale: bool) -> DependencyEdge {
        DependencyEdge {
            from_repo: from.to_string(),
            to_repo: to.to_string(),
            dep_type: DepType::Submodule,
            current_commit: "aaa".to_string(),
            latest_commit: if stale {
                "bbb".to_string()
            } else {
                "aaa".to_string()
            },
            is_stale: stale,
        }
    }

    struct MockPrCreator {
        counter: AtomicU64,
    }

    impl MockPrCreator {
        fn new() -> Self {
            Self {
                counter: AtomicU64::new(1),
            }
        }
    }

    impl PrCreator for MockPrCreator {
        async fn create_cascade_pr(
            &self,
            path: &CascadePath,
            _labels: &[String],
        ) -> Result<PullRequest> {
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

    #[test]
    fn should_preview_batch_with_correct_merge_order() {
        let nodes = vec![make_node("A"), make_node("B"), make_node("C")];
        // B depends on A, C depends on B
        let edges = vec![
            make_edge("B", "A", true),
            make_edge("C", "B", true),
        ];

        let drifted = vec![
            "A".to_string(),
            "B".to_string(),
            "C".to_string(),
        ];

        let preview =
            BatchPromotion::preview(&drifted, &nodes, &edges, "constellation/")
                .unwrap();

        // Merge order should be A, B, C (dependencies first)
        assert_eq!(preview.merge_order[0], "A");
        assert_eq!(preview.merge_order[1], "B");
        assert_eq!(preview.merge_order[2], "C");

        // Should have promotions for the 2 stale edges
        assert_eq!(preview.promotions.len(), 2);
    }

    #[test]
    fn should_respect_dependency_order_in_batch() {
        let nodes = vec![
            make_node("core"),
            make_node("api"),
            make_node("web"),
        ];
        let edges = vec![
            make_edge("api", "core", true),
            make_edge("web", "core", true),
        ];

        let drifted = vec![
            "core".to_string(),
            "api".to_string(),
            "web".to_string(),
        ];

        let preview =
            BatchPromotion::preview(&drifted, &nodes, &edges, "constellation/")
                .unwrap();

        // core should come before api and web
        let pos_core = preview
            .merge_order
            .iter()
            .position(|n| n == "core")
            .unwrap();
        let pos_api = preview
            .merge_order
            .iter()
            .position(|n| n == "api")
            .unwrap();
        let pos_web = preview
            .merge_order
            .iter()
            .position(|n| n == "web")
            .unwrap();

        assert!(pos_core < pos_api);
        assert!(pos_core < pos_web);
    }

    #[tokio::test]
    async fn should_execute_batch_using_creator() {
        let nodes = vec![make_node("A"), make_node("B"), make_node("C")];
        let edges = vec![
            make_edge("B", "A", true),
            make_edge("C", "B", true),
        ];

        let drifted = vec![
            "A".to_string(),
            "B".to_string(),
            "C".to_string(),
        ];

        let preview =
            BatchPromotion::preview(&drifted, &nodes, &edges, "constellation/")
                .unwrap();

        let creator = MockPrCreator::new();
        let result = BatchPromotion::execute(
            &preview,
            &creator,
            &["constellation".to_string()],
        )
        .await;

        assert_eq!(result.status, OperationStatus::Success);
        assert_eq!(result.created_prs.len(), 2);
        assert!(result.error.is_none());
    }
}
