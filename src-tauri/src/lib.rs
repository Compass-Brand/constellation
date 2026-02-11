pub mod cascade;
pub mod config;
pub mod db;
pub mod discovery;
pub mod github;
pub mod graph;
pub mod poller;
pub mod types;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
