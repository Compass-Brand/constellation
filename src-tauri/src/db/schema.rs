use anyhow::{Context, Result};
use rusqlite::Connection;

const CREATE_REPOS: &str = "
CREATE TABLE IF NOT EXISTS repos (
    name TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'up_to_date',
    default_branch TEXT NOT NULL DEFAULT 'main',
    tags TEXT DEFAULT '[]',
    local_path TEXT,
    last_updated TEXT NOT NULL
)";

const CREATE_EDGES: &str = "
CREATE TABLE IF NOT EXISTS edges (
    from_repo TEXT NOT NULL,
    to_repo TEXT NOT NULL,
    dep_type TEXT NOT NULL DEFAULT 'submodule',
    current_commit TEXT NOT NULL,
    latest_commit TEXT NOT NULL,
    is_stale INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (from_repo, to_repo)
)";

const CREATE_EVENTS: &str = "
CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    repo_name TEXT NOT NULL,
    description TEXT NOT NULL,
    url TEXT,
    timestamp TEXT NOT NULL
)";

const CREATE_EVENTS_IDX_TIMESTAMP: &str =
    "CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC)";

const CREATE_EVENTS_IDX_REPO: &str =
    "CREATE INDEX IF NOT EXISTS idx_events_repo ON events(repo_name)";

const CREATE_APP_SETTINGS: &str = "
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
)";

const CREATE_CASCADE_HISTORY: &str = "
CREATE TABLE IF NOT EXISTS cascade_history (
    cascade_id TEXT PRIMARY KEY,
    trigger_repo TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_prs TEXT DEFAULT '[]',
    created_at TEXT NOT NULL,
    completed_at TEXT
)";

/// Initialize the database schema with WAL mode enabled.
pub fn init_schema(conn: &Connection) -> Result<()> {
    conn.pragma_update(None, "journal_mode", "wal")
        .context("failed to enable WAL mode")?;

    conn.execute_batch(CREATE_REPOS)
        .context("failed to create repos table")?;
    conn.execute_batch(CREATE_EDGES)
        .context("failed to create edges table")?;
    conn.execute_batch(CREATE_EVENTS)
        .context("failed to create events table")?;
    conn.execute_batch(CREATE_EVENTS_IDX_TIMESTAMP)
        .context("failed to create events timestamp index")?;
    conn.execute_batch(CREATE_EVENTS_IDX_REPO)
        .context("failed to create events repo index")?;
    conn.execute_batch(CREATE_CASCADE_HISTORY)
        .context("failed to create cascade_history table")?;
    conn.execute_batch(CREATE_APP_SETTINGS)
        .context("failed to create app_settings table")?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_create_all_tables() {
        let conn = Connection::open_in_memory().unwrap();
        init_schema(&conn).unwrap();

        let tables: Vec<String> = conn
            .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
            .unwrap()
            .query_map([], |row| row.get(0))
            .unwrap()
            .filter_map(|r| r.ok())
            .collect();

        assert!(tables.contains(&"repos".to_string()));
        assert!(tables.contains(&"edges".to_string()));
        assert!(tables.contains(&"events".to_string()));
        assert!(tables.contains(&"cascade_history".to_string()));
    }

    #[test]
    fn should_create_indexes() {
        let conn = Connection::open_in_memory().unwrap();
        init_schema(&conn).unwrap();

        let indexes: Vec<String> = conn
            .prepare("SELECT name FROM sqlite_master WHERE type='index' ORDER BY name")
            .unwrap()
            .query_map([], |row| row.get(0))
            .unwrap()
            .filter_map(|r| r.ok())
            .collect();

        assert!(indexes.contains(&"idx_events_timestamp".to_string()));
        assert!(indexes.contains(&"idx_events_repo".to_string()));
    }

    #[test]
    fn should_be_idempotent() {
        let conn = Connection::open_in_memory().unwrap();
        init_schema(&conn).unwrap();
        // Calling again should not error
        init_schema(&conn).unwrap();
    }
}
