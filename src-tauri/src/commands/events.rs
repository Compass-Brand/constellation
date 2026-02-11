use tauri::State;

use crate::types::{Event, EventFilter};

use super::AppState;

#[tauri::command]
pub async fn get_events(
    filter: EventFilter,
    state: State<'_, AppState>,
) -> Result<Vec<Event>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.query_events(&filter).map_err(|e| e.to_string())
}
