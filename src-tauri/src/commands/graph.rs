use std::path::Path;

use tauri::State;

use crate::config::load_config;
use crate::discovery::discover_workspace;
use crate::graph::GraphBuilder;
use crate::types::Graph;

use super::AppState;

#[tauri::command]
pub async fn discover_repos(
    workspace_path: String,
    state: State<'_, AppState>,
) -> Result<Graph, String> {
    let path = Path::new(&workspace_path);
    let config = load_config(path).map_err(|e| e.to_string())?;

    // Fetch org repos if configured
    let org_repos = if config.discovery.scan_org_repos {
        let client = state.github.read().await;
        client.list_org_repos().await.map_err(|e| e.to_string())?
    } else {
        Vec::new()
    };

    let result = discover_workspace(path, &org_repos, &config).map_err(|e| e.to_string())?;

    let graph = GraphBuilder::build(result.repos, result.edges);

    // Cache in DB
    {
        let db = state.db.lock().map_err(|e| e.to_string())?;
        GraphBuilder::cache_to_db(&graph, &db).map_err(|e| e.to_string())?;
    }

    // Cache in memory
    {
        let mut cache = state.graph_cache.write().await;
        *cache = Some(graph.clone());
    }

    Ok(graph)
}

#[tauri::command]
pub async fn get_graph(state: State<'_, AppState>) -> Result<Graph, String> {
    // Try memory cache first
    let cache = state.graph_cache.read().await;
    if let Some(ref graph) = *cache {
        return Ok(graph.clone());
    }
    drop(cache);

    // Fall back to DB
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let graph = GraphBuilder::load_from_db(&db).map_err(|e| e.to_string())?;

    Ok(graph)
}

#[tauri::command]
pub async fn refresh_graph(state: State<'_, AppState>) -> Result<Graph, String> {
    // Reload from DB (could be updated by poller)
    let graph = {
        let db = state.db.lock().map_err(|e| e.to_string())?;
        GraphBuilder::load_from_db(&db).map_err(|e| e.to_string())?
    };

    // Update memory cache
    let mut cache = state.graph_cache.write().await;
    *cache = Some(graph.clone());

    Ok(graph)
}
