use tauri::State;

use crate::types::OrgInfo;

use super::AppState;

#[tauri::command]
pub async fn list_user_orgs(state: State<'_, AppState>) -> Result<Vec<OrgInfo>, String> {
    let client = state.github.read().await;
    client.list_user_orgs().await.map_err(|e| e.to_string())
}
