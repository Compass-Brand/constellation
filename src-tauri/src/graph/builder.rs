use std::collections::{HashMap, HashSet, VecDeque};

use anyhow::Result;

use crate::db::Database;
use crate::types::{DependencyEdge, Graph, RepoNode};

/// Builds and maintains the dependency graph.
pub struct GraphBuilder;

impl GraphBuilder {
    /// Build a Graph from repos and edges.
    pub fn build(repos: Vec<RepoNode>, edges: Vec<DependencyEdge>) -> Graph {
        let now = chrono::Utc::now().to_rfc3339();
        Graph {
            nodes: repos,
            edges,
            last_updated: now,
        }
    }

    /// Topological sort: returns repo names in dependency order
    /// (dependencies first, dependents last).
    pub fn topological_sort(
        nodes: &[RepoNode],
        edges: &[DependencyEdge],
    ) -> Result<Vec<String>> {
        let node_names: HashSet<String> =
            nodes.iter().map(|n| n.name.clone()).collect();

        // Build adjacency list and in-degree map
        // edge: from_repo depends on to_repo
        // so to_repo must come before from_repo
        let mut in_degree: HashMap<String, usize> = HashMap::new();
        let mut adj: HashMap<String, Vec<String>> = HashMap::new();

        for name in &node_names {
            in_degree.entry(name.clone()).or_insert(0);
            adj.entry(name.clone()).or_default();
        }

        for edge in edges {
            if node_names.contains(&edge.from_repo)
                && node_names.contains(&edge.to_repo)
            {
                // to_repo -> from_repo (dependency before dependent)
                adj.entry(edge.to_repo.clone())
                    .or_default()
                    .push(edge.from_repo.clone());
                *in_degree.entry(edge.from_repo.clone()).or_insert(0) += 1;
            }
        }

        // Kahn's algorithm
        let mut queue: VecDeque<String> = in_degree
            .iter()
            .filter(|(_, &deg)| deg == 0)
            .map(|(name, _)| name.clone())
            .collect();

        // Sort the queue for deterministic output
        let mut sorted_queue: Vec<String> = queue.drain(..).collect();
        sorted_queue.sort();
        queue.extend(sorted_queue);

        let mut result = Vec::new();

        while let Some(node) = queue.pop_front() {
            result.push(node.clone());

            if let Some(neighbors) = adj.get(&node) {
                let mut sorted_neighbors = neighbors.clone();
                sorted_neighbors.sort();
                for neighbor in sorted_neighbors {
                    if let Some(deg) = in_degree.get_mut(&neighbor) {
                        *deg -= 1;
                        if *deg == 0 {
                            queue.push_back(neighbor);
                        }
                    }
                }
            }
        }

        if result.len() != node_names.len() {
            anyhow::bail!("cycle detected in dependency graph");
        }

        Ok(result)
    }

    /// Cache graph to SQLite.
    pub fn cache_to_db(graph: &Graph, db: &Database) -> Result<()> {
        for node in &graph.nodes {
            db.upsert_repo(node)?;
        }
        for edge in &graph.edges {
            db.upsert_edge(edge)?;
        }
        Ok(())
    }

    /// Load graph from SQLite cache.
    pub fn load_from_db(db: &Database) -> Result<Graph> {
        let repos = db.get_all_repos()?;
        let edges = db.get_all_edges()?;
        Ok(Graph {
            nodes: repos,
            edges,
            last_updated: chrono::Utc::now().to_rfc3339(),
        })
    }

    /// Incrementally update graph with new repos and edges.
    /// Merges new data with existing, updating matching nodes.
    pub fn incremental_update(
        existing: &Graph,
        new_repos: &[RepoNode],
        new_edges: &[DependencyEdge],
    ) -> Graph {
        let mut repos_map: HashMap<String, RepoNode> = existing
            .nodes
            .iter()
            .map(|n| (n.name.clone(), n.clone()))
            .collect();

        for repo in new_repos {
            repos_map.insert(repo.name.clone(), repo.clone());
        }

        let mut edge_set: HashSet<(String, String)> = HashSet::new();
        let mut edges: Vec<DependencyEdge> = Vec::new();

        for edge in &existing.edges {
            let key = (edge.from_repo.clone(), edge.to_repo.clone());
            if edge_set.insert(key) {
                edges.push(edge.clone());
            }
        }

        for edge in new_edges {
            let key = (edge.from_repo.clone(), edge.to_repo.clone());
            if edge_set.contains(&key) {
                // Update existing edge
                if let Some(existing_edge) =
                    edges.iter_mut().find(|e| e.from_repo == edge.from_repo && e.to_repo == edge.to_repo)
                {
                    existing_edge.current_commit = edge.current_commit.clone();
                    existing_edge.latest_commit = edge.latest_commit.clone();
                    existing_edge.is_stale = edge.is_stale;
                }
            } else {
                edge_set.insert(key);
                edges.push(edge.clone());
            }
        }

        Graph {
            nodes: repos_map.into_values().collect(),
            edges,
            last_updated: chrono::Utc::now().to_rfc3339(),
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
    fn should_build_graph_from_repos_and_edges() {
        let repos = vec![make_node("a"), make_node("b"), make_node("c")];
        let edges = vec![make_edge("b", "a"), make_edge("c", "a")];

        let graph = GraphBuilder::build(repos, edges);

        assert_eq!(graph.nodes.len(), 3);
        assert_eq!(graph.edges.len(), 2);
    }

    #[test]
    fn should_topological_sort_linear_chain() {
        // c -> b -> a (c depends on b, b depends on a)
        let nodes = vec![make_node("a"), make_node("b"), make_node("c")];
        let edges = vec![make_edge("b", "a"), make_edge("c", "b")];

        let order = GraphBuilder::topological_sort(&nodes, &edges).unwrap();

        let pos_a = order.iter().position(|n| n == "a").unwrap();
        let pos_b = order.iter().position(|n| n == "b").unwrap();
        let pos_c = order.iter().position(|n| n == "c").unwrap();

        // a before b before c
        assert!(pos_a < pos_b);
        assert!(pos_b < pos_c);
    }

    #[test]
    fn should_topological_sort_diamond_dependencies() {
        // d depends on b and c, b depends on a, c depends on a
        let nodes = vec![
            make_node("a"),
            make_node("b"),
            make_node("c"),
            make_node("d"),
        ];
        let edges = vec![
            make_edge("b", "a"),
            make_edge("c", "a"),
            make_edge("d", "b"),
            make_edge("d", "c"),
        ];

        let order = GraphBuilder::topological_sort(&nodes, &edges).unwrap();

        let pos_a = order.iter().position(|n| n == "a").unwrap();
        let pos_b = order.iter().position(|n| n == "b").unwrap();
        let pos_c = order.iter().position(|n| n == "c").unwrap();
        let pos_d = order.iter().position(|n| n == "d").unwrap();

        // a must come before b and c
        assert!(pos_a < pos_b);
        assert!(pos_a < pos_c);
        // b and c must come before d
        assert!(pos_b < pos_d);
        assert!(pos_c < pos_d);
    }

    #[test]
    fn should_cache_and_load_from_db() {
        let db = Database::open_in_memory().unwrap();

        let repos = vec![make_node("a"), make_node("b")];
        let edges = vec![make_edge("b", "a")];
        let graph = GraphBuilder::build(repos, edges);

        GraphBuilder::cache_to_db(&graph, &db).unwrap();
        let loaded = GraphBuilder::load_from_db(&db).unwrap();

        assert_eq!(loaded.nodes.len(), 2);
        assert_eq!(loaded.edges.len(), 1);
    }

    #[test]
    fn should_incremental_update() {
        let initial = Graph {
            nodes: vec![make_node("a"), make_node("b")],
            edges: vec![make_edge("b", "a")],
            last_updated: String::new(),
        };

        let new_repos = vec![make_node("c")];
        let new_edges = vec![make_edge("c", "a")];

        let updated =
            GraphBuilder::incremental_update(&initial, &new_repos, &new_edges);

        assert_eq!(updated.nodes.len(), 3);
        assert_eq!(updated.edges.len(), 2);
    }
}
