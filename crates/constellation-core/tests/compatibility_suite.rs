use constellation_core::cascade::CascadePreviewBuilder;
use constellation_core::graph::GraphBuilder;
use constellation_core::types::{DepType, DependencyEdge, RepoNode, RepoStatus};

fn node(name: &str) -> RepoNode {
    RepoNode {
        name: name.to_string(),
        full_name: format!("org/{name}"),
        status: RepoStatus::UpToDate,
        default_branch: "main".to_string(),
        tags: Vec::new(),
        local_path: None,
    }
}

fn edge(from: &str, to: &str) -> DependencyEdge {
    DependencyEdge {
        from_repo: from.to_string(),
        to_repo: to.to_string(),
        dep_type: DepType::Submodule,
        current_commit: "aaa".to_string(),
        latest_commit: "bbb".to_string(),
        is_stale: true,
    }
}

#[test]
fn compatibility_graph_and_cascade_behavior_is_preserved() {
    let nodes = vec![node("core"), node("api"), node("web")];
    let edges = vec![edge("api", "core"), edge("web", "api")];

    let order =
        GraphBuilder::topological_sort(&nodes, &edges).expect("topological sort should succeed");
    assert_eq!(order, vec!["core", "api", "web"]);

    let preview = CascadePreviewBuilder::preview("core", &nodes, &edges, "constellation/");
    assert_eq!(preview.total_prs, 2);
    assert_eq!(preview.paths[0].from_repo, "core");
    assert_eq!(preview.paths[0].to_repo, "api");
}
