use tauri::State;

use crate::cascade::batch::BatchPromotion;
use crate::cascade::executor::PrCreator;
use crate::cascade::{CascadeExecutor, CascadePreviewBuilder};
use crate::config::load_config;
use crate::graph::DriftDetector;
use crate::types::{
    BatchPreview, BatchResult, CascadePath, CascadePreview, CascadeResult, DriftInfo, PullRequest,
};

use super::AppState;

#[tauri::command]
pub async fn preview_cascade(
    trigger_repo: String,
    workspace_path: String,
    state: State<'_, AppState>,
) -> Result<CascadePreview, String> {
    let cache = state.graph_cache.read().await;
    let graph = cache
        .as_ref()
        .ok_or_else(|| "no graph loaded; run discover first".to_string())?;

    let path = std::path::Path::new(&workspace_path);
    let config = load_config(path).map_err(|e| e.to_string())?;

    let preview = CascadePreviewBuilder::preview(
        &trigger_repo,
        &graph.nodes,
        &graph.edges,
        &config.cascade.branch_prefix,
    );

    Ok(preview)
}

/// Adapter that implements PrCreator using the GitHubClient.
struct GitHubPrCreator {
    org: String,
    github: std::sync::Arc<tokio::sync::RwLock<crate::github::GitHubClient>>,
}

impl PrCreator for GitHubPrCreator {
    async fn create_cascade_pr(
        &self,
        path: &CascadePath,
        labels: &[String],
    ) -> anyhow::Result<PullRequest> {
        let client = self.github.read().await;
        client
            .create_pr(
                &self.org,
                &path.to_repo,
                &path.pr_title,
                &path.branch_name,
                "main",
                &format!(
                    "Auto-created by Constellation cascade from {}",
                    path.from_repo
                ),
                labels,
            )
            .await
    }
}

#[tauri::command]
pub async fn execute_cascade(
    preview: CascadePreview,
    workspace_path: String,
    state: State<'_, AppState>,
) -> Result<CascadeResult, String> {
    let path = std::path::Path::new(&workspace_path);
    let config = load_config(path).map_err(|e| e.to_string())?;

    let client = state.github.read().await;
    let org = client.org().to_string();
    drop(client);

    let creator = GitHubPrCreator {
        org,
        github: state.github.clone(),
    };

    let labels = vec![config.cascade.pr_label.clone()];
    let result = CascadeExecutor::execute(&preview, &creator, &labels).await;

    // Store result in DB
    {
        let db = state.db.lock().map_err(|e| e.to_string())?;
        db.store_cascade(&result).map_err(|e| e.to_string())?;
    }

    Ok(result)
}

#[tauri::command]
pub async fn get_drift(state: State<'_, AppState>) -> Result<Vec<DriftInfo>, String> {
    let cache = state.graph_cache.read().await;
    let graph = cache
        .as_ref()
        .ok_or_else(|| "no graph loaded; run discover first".to_string())?;

    let drift = DriftDetector::detect(&graph.edges, &graph.nodes);
    Ok(drift)
}

#[tauri::command]
pub async fn preview_batch(
    drifted_repos: Vec<String>,
    workspace_path: String,
    state: State<'_, AppState>,
) -> Result<BatchPreview, String> {
    let cache = state.graph_cache.read().await;
    let graph = cache
        .as_ref()
        .ok_or_else(|| "no graph loaded; run discover first".to_string())?;

    let path = std::path::Path::new(&workspace_path);
    let config = load_config(path).map_err(|e| e.to_string())?;

    BatchPromotion::preview(
        &drifted_repos,
        &graph.nodes,
        &graph.edges,
        &config.cascade.branch_prefix,
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn execute_batch(
    preview: BatchPreview,
    workspace_path: String,
    state: State<'_, AppState>,
) -> Result<BatchResult, String> {
    let path = std::path::Path::new(&workspace_path);
    let config = load_config(path).map_err(|e| e.to_string())?;

    let client = state.github.read().await;
    let org = client.org().to_string();
    drop(client);

    let creator = GitHubPrCreator {
        org,
        github: state.github.clone(),
    };

    let labels = vec![config.cascade.pr_label.clone()];
    let result = BatchPromotion::execute(&preview, &creator, &labels).await;

    Ok(result)
}
