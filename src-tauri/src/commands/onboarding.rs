use tauri::State;

use crate::types::{OrgInfo, RepoNode};

use super::AppState;

#[tauri::command]
pub async fn list_user_orgs(state: State<'_, AppState>) -> Result<Vec<OrgInfo>, String> {
    let client = state.github.read().await;
    client.list_user_orgs().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn list_org_repos_standalone(
    org_name: String,
    state: State<'_, AppState>,
) -> Result<Vec<RepoNode>, String> {
    let mut client = state.github.write().await;
    client.set_org(&org_name);
    client.list_org_repos().await.map_err(|e| e.to_string())
}
