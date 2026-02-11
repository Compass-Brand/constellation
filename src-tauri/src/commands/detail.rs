use tauri::State;

use crate::types::{DependencyEdge, RepoDetail};

use super::AppState;

#[tauri::command]
pub async fn get_repo_detail(
    repo_name: String,
    state: State<'_, AppState>,
) -> Result<RepoDetail, String> {
    let cache = state.graph_cache.read().await;
    let graph = cache
        .as_ref()
        .ok_or_else(|| "no graph loaded; run discover first".to_string())?;

    let node = graph
        .nodes
        .iter()
        .find(|n| n.name == repo_name)
        .cloned()
        .ok_or_else(|| format!("repo '{repo_name}' not found in graph"))?;

    let upstream_deps: Vec<DependencyEdge> = graph
        .edges
        .iter()
        .filter(|e| e.from_repo == repo_name)
        .cloned()
        .collect();

    let downstream_deps: Vec<DependencyEdge> = graph
        .edges
        .iter()
        .filter(|e| e.to_repo == repo_name)
        .cloned()
        .collect();

    // Fetch open PRs from GitHub if authenticated
    let client = state.github.read().await;
    let open_prs = if client.auth_status().authenticated {
        let org = client.org().to_string();
        client
            .list_open_prs(&org, &repo_name)
            .await
            .unwrap_or_default()
    } else {
        Vec::new()
    };

    Ok(RepoDetail {
        node,
        open_prs,
        recent_commits: Vec::new(), // Populated later via git log
        upstream_deps,
        downstream_deps,
    })
}
