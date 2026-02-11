use crate::types::{CiStatus, DependencyEdge, DriftInfo, RepoNode};

/// Detect drift across all edges in the graph.
pub struct DriftDetector;

impl DriftDetector {
    /// Compute drift info for all stale edges.
    pub fn detect(
        edges: &[DependencyEdge],
        nodes: &[RepoNode],
    ) -> Vec<DriftInfo> {
        edges
            .iter()
            .filter(|e| e.is_stale)
            .map(|edge| {
                let commits_behind = if edge.current_commit == edge.latest_commit {
                    0
                } else {
                    // Without actual git history, estimate from data
                    // The caller should provide real commit counts
                    1
                };

                let _upstream_node = nodes.iter().find(|n| n.name == edge.to_repo);

                DriftInfo {
                    repo_name: edge.from_repo.clone(),
                    dependency: edge.to_repo.clone(),
                    commits_behind,
                    time_behind_hours: 0.0, // Caller must populate with real data
                    upstream_ci_status: CiStatus::None,
                }
            })
            .collect()
    }

    /// Compute drift info with specific commit counts and time data.
    pub fn detect_with_details(
        edges: &[DependencyEdge],
        commit_counts: &std::collections::HashMap<(String, String), u32>,
        time_behind: &std::collections::HashMap<(String, String), f64>,
        ci_statuses: &std::collections::HashMap<String, CiStatus>,
    ) -> Vec<DriftInfo> {
        edges
            .iter()
            .filter(|e| e.is_stale)
            .map(|edge| {
                let key = (edge.from_repo.clone(), edge.to_repo.clone());
                let commits = commit_counts.get(&key).copied().unwrap_or(1);
                let hours = time_behind.get(&key).copied().unwrap_or(0.0);
                let ci = ci_statuses
                    .get(&edge.to_repo)
                    .cloned()
                    .unwrap_or(CiStatus::None);

                DriftInfo {
                    repo_name: edge.from_repo.clone(),
                    dependency: edge.to_repo.clone(),
                    commits_behind: commits,
                    time_behind_hours: hours,
                    upstream_ci_status: ci,
                }
            })
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{DepType, RepoStatus};
    use std::collections::HashMap;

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

    #[test]
    fn should_detect_drift_for_stale_edges() {
        let edges = vec![
            make_edge("web-app", "core-lib", true),
            make_edge("api", "core-lib", false),
            make_edge("web-app", "shared", true),
        ];
        let nodes = vec![
            make_node("web-app"),
            make_node("core-lib"),
            make_node("api"),
            make_node("shared"),
        ];

        let drift = DriftDetector::detect(&edges, &nodes);
        assert_eq!(drift.len(), 2);
        assert!(drift.iter().any(|d| d.repo_name == "web-app" && d.dependency == "core-lib"));
        assert!(drift.iter().any(|d| d.repo_name == "web-app" && d.dependency == "shared"));
    }

    #[test]
    fn should_return_empty_when_no_stale_edges() {
        let edges = vec![make_edge("a", "b", false)];
        let nodes = vec![make_node("a"), make_node("b")];
        let drift = DriftDetector::detect(&edges, &nodes);
        assert!(drift.is_empty());
    }

    #[test]
    fn should_detect_with_details() {
        let edges = vec![make_edge("web-app", "core-lib", true)];

        let mut commits = HashMap::new();
        commits.insert(
            ("web-app".to_string(), "core-lib".to_string()),
            5,
        );

        let mut time = HashMap::new();
        time.insert(
            ("web-app".to_string(), "core-lib".to_string()),
            48.5,
        );

        let mut ci = HashMap::new();
        ci.insert("core-lib".to_string(), CiStatus::Passing);

        let drift =
            DriftDetector::detect_with_details(&edges, &commits, &time, &ci);

        assert_eq!(drift.len(), 1);
        assert_eq!(drift[0].commits_behind, 5);
        assert_eq!(drift[0].time_behind_hours, 48.5);
        assert_eq!(drift[0].upstream_ci_status, CiStatus::Passing);
    }
}
