use std::collections::{HashMap, HashSet, VecDeque};

use crate::types::{CascadePath, CascadePreview, DependencyEdge, RepoNode};

/// Builds cascade preview by walking the graph upward from a trigger repo.
pub struct CascadePreviewBuilder;

impl CascadePreviewBuilder {
    /// Compute cascade paths from a trigger repo upward through the graph.
    /// "Upward" means: find all repos that depend ON the trigger repo
    /// (direct and transitive), then create cascade paths for each hop.
    pub fn preview(
        trigger_repo: &str,
        nodes: &[RepoNode],
        edges: &[DependencyEdge],
        branch_prefix: &str,
    ) -> CascadePreview {
        let cascade_id = uuid::Uuid::new_v4().to_string();

        // Build reverse adjacency: for each repo, who depends on it?
        let mut dependents: HashMap<String, Vec<String>> = HashMap::new();
        for edge in edges {
            dependents
                .entry(edge.to_repo.clone())
                .or_default()
                .push(edge.from_repo.clone());
        }

        let node_set: HashSet<String> =
            nodes.iter().map(|n| n.name.clone()).collect();

        // BFS upward from trigger repo
        let mut paths = Vec::new();
        let mut visited = HashSet::new();
        let mut queue = VecDeque::new();

        visited.insert(trigger_repo.to_string());
        queue.push_back(trigger_repo.to_string());

        while let Some(current) = queue.pop_front() {
            if let Some(parents) = dependents.get(&current) {
                let mut sorted_parents = parents.clone();
                sorted_parents.sort();

                for parent in sorted_parents {
                    if !node_set.contains(&parent) || !visited.insert(parent.clone()) {
                        continue;
                    }

                    let branch_name = format!(
                        "{branch_prefix}update-{}-in-{}",
                        current, parent
                    );
                    let pr_title = format!(
                        "chore: update {} submodule pointer",
                        current
                    );

                    paths.push(CascadePath {
                        from_repo: current.clone(),
                        to_repo: parent.clone(),
                        branch_name,
                        pr_title,
                    });

                    queue.push_back(parent);
                }
            }
        }

        let total_prs = paths.len() as u32;

        CascadePreview {
            cascade_id,
            trigger_repo: trigger_repo.to_string(),
            paths,
            total_prs,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{DepType, RepoStatus};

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

    fn make_edge(from: &str, to: &str) -> DependencyEdge {
        DependencyEdge {
            from_repo: from.to_string(),
            to_repo: to.to_string(),
            dep_type: DepType::Submodule,
            current_commit: "aaa".to_string(),
            latest_commit: "aaa".to_string(),
            is_stale: false,
        }
    }

    #[test]
    fn should_produce_cascade_for_linear_chain() {
        // C depends on B, B depends on A
        // Trigger: A -> cascade to B, then to C
        let nodes = vec![make_node("A"), make_node("B"), make_node("C")];
        let edges = vec![make_edge("B", "A"), make_edge("C", "B")];

        let preview = CascadePreviewBuilder::preview(
            "A",
            &nodes,
            &edges,
            "constellation/",
        );

        assert_eq!(preview.trigger_repo, "A");
        assert_eq!(preview.paths.len(), 2);
        assert_eq!(preview.total_prs, 2);

        // First hop: A -> B
        assert_eq!(preview.paths[0].from_repo, "A");
        assert_eq!(preview.paths[0].to_repo, "B");

        // Second hop: B -> C
        assert_eq!(preview.paths[1].from_repo, "B");
        assert_eq!(preview.paths[1].to_repo, "C");
    }

    #[test]
    fn should_produce_cascade_for_diamond() {
        // D depends on B and C, B depends on A, C depends on A
        // Trigger: A -> cascade to B, C, then D
        let nodes = vec![
            make_node("A"),
            make_node("B"),
            make_node("C"),
            make_node("D"),
        ];
        let edges = vec![
            make_edge("B", "A"),
            make_edge("C", "A"),
            make_edge("D", "B"),
            make_edge("D", "C"),
        ];

        let preview = CascadePreviewBuilder::preview(
            "A",
            &nodes,
            &edges,
            "constellation/",
        );

        assert_eq!(preview.trigger_repo, "A");

        // Should have paths: A->B, A->C, B->D (or C->D, but D only once)
        assert!(preview.paths.len() >= 3);

        // D should appear exactly once as a target
        let d_targets: Vec<_> = preview
            .paths
            .iter()
            .filter(|p| p.to_repo == "D")
            .collect();
        assert_eq!(d_targets.len(), 1);
    }

    #[test]
    fn should_produce_empty_cascade_for_leaf() {
        let nodes = vec![make_node("A"), make_node("B")];
        let edges = vec![make_edge("B", "A")];

        // B is a leaf (nothing depends on B)
        let preview = CascadePreviewBuilder::preview(
            "B",
            &nodes,
            &edges,
            "constellation/",
        );

        assert_eq!(preview.paths.len(), 0);
        assert_eq!(preview.total_prs, 0);
    }

    #[test]
    fn should_include_branch_name_and_pr_title() {
        let nodes = vec![make_node("core"), make_node("app")];
        let edges = vec![make_edge("app", "core")];

        let preview = CascadePreviewBuilder::preview(
            "core",
            &nodes,
            &edges,
            "constellation/",
        );

        assert_eq!(preview.paths.len(), 1);
        assert!(preview.paths[0].branch_name.starts_with("constellation/"));
        assert!(preview.paths[0].pr_title.contains("core"));
    }
}
