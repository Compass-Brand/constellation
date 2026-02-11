pub mod auth;
pub mod cascade;
pub mod config;
pub mod detail;
pub mod events;
pub mod graph;
pub mod onboarding;

use std::sync::{Arc, Mutex};

use tokio::sync::RwLock;

use crate::db::Database;
use crate::github::GitHubClient;
use crate::types::Graph;

/// Shared application state managed by Tauri.
pub struct AppState {
    pub github: Arc<RwLock<GitHubClient>>,
    pub db: Arc<Mutex<Database>>,
    pub graph_cache: Arc<RwLock<Option<Graph>>>,
}

impl AppState {
    pub fn new() -> Self {
        let db = Database::open_in_memory().expect("failed to open in-memory database");

        Self {
            github: Arc::new(RwLock::new(GitHubClient::new())),
            db: Arc::new(Mutex::new(db)),
            graph_cache: Arc::new(RwLock::new(None)),
        }
    }

    pub fn with_db_path(db_path: &str) -> Self {
        let db = Database::open(db_path).expect("failed to open database");

        Self {
            github: Arc::new(RwLock::new(GitHubClient::new())),
            db: Arc::new(Mutex::new(db)),
            graph_cache: Arc::new(RwLock::new(None)),
        }
    }
}

impl Default for AppState {
    fn default() -> Self {
        Self::new()
    }
}
