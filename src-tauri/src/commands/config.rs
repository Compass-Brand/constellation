use std::path::Path;

use tauri::State;

use crate::config::load_config;
use crate::types::ConstellationConfig;

use super::AppState;

#[tauri::command]
pub async fn get_config(
    workspace_path: String,
    _state: State<'_, AppState>,
) -> Result<ConstellationConfig, String> {
    let path = Path::new(&workspace_path);
    load_config(path).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn save_config(
    workspace_path: String,
    config: ConstellationConfig,
    _state: State<'_, AppState>,
) -> Result<(), String> {
    let path = Path::new(&workspace_path);
    let config_path = path.join("constellation.toml");

    let toml_str = toml::to_string_pretty(&config).map_err(|e| e.to_string())?;

    std::fs::write(&config_path, toml_str)
        .map_err(|e| format!("failed to write {}: {e}", config_path.display()))?;

    Ok(())
}
