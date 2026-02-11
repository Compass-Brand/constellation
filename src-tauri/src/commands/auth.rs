use tauri::State;

use crate::types::AuthStatus;

use super::AppState;

#[tauri::command]
pub async fn github_auth(token: String, state: State<'_, AppState>) -> Result<AuthStatus, String> {
    let mut client = state.github.write().await;
    client.authenticate(&token).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_auth_status(state: State<'_, AppState>) -> Result<AuthStatus, String> {
    let client = state.github.read().await;
    Ok(client.auth_status().clone())
}
