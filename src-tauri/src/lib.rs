pub mod cascade;
pub mod commands;
pub mod config;
pub mod db;
pub mod discovery;
pub mod github;
pub mod graph;
pub mod poller;
pub mod types;

use commands::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default()
        .manage(AppState::new())
        .plugin(tauri_plugin_dialog::init());

    #[cfg(all(feature = "mcp-bridge", debug_assertions))]
    {
        builder = builder.plugin(tauri_plugin_mcp_bridge::init());
    }

    builder.invoke_handler(tauri::generate_handler![
            commands::auth::github_auth,
            commands::auth::get_auth_status,
            commands::graph::discover_repos,
            commands::graph::get_graph,
            commands::graph::refresh_graph,
            commands::detail::get_repo_detail,
            commands::events::get_events,
            commands::cascade::preview_cascade,
            commands::cascade::execute_cascade,
            commands::cascade::get_drift,
            commands::cascade::preview_batch,
            commands::cascade::execute_batch,
            commands::config::get_config,
            commands::config::save_config,
            commands::onboarding::list_user_orgs,
            commands::onboarding::list_org_repos_standalone,
            commands::onboarding::scan_local_directory,
            commands::onboarding::save_workspace_path,
            commands::onboarding::get_workspace_path,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
