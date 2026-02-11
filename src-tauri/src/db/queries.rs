use anyhow::{Context, Result};
use rusqlite::OptionalExtension;
use rusqlite::{params, Connection};

use crate::types::{
    CascadeResult, CreatedPr, DepType, DependencyEdge, Event, EventFilter, EventType,
    OperationStatus, RepoNode, RepoStatus,
};

use super::schema::init_schema;

/// Database wrapper providing typed CRUD operations.
pub struct Database {
    conn: Connection,
}

impl Database {
    /// Open an in-memory database (for testing).
    pub fn open_in_memory() -> Result<Self> {
        let conn = Connection::open_in_memory().context("failed to open in-memory database")?;
        init_schema(&conn)?;
        Ok(Self { conn })
    }

    /// Open a database at the given file path.
    pub fn open(path: &str) -> Result<Self> {
        let conn = Connection::open(path).context("failed to open database")?;
        init_schema(&conn)?;
        Ok(Self { conn })
    }

    pub fn conn(&self) -> &Connection {
        &self.conn
    }

    // === Repos ===

    pub fn upsert_repo(&self, repo: &RepoNode) -> Result<()> {
        let status = serde_json::to_string(&repo.status)?;
        let tags = serde_json::to_string(&repo.tags)?;
        let now = chrono::Utc::now().to_rfc3339();

        self.conn.execute(
            "INSERT INTO repos (name, full_name, status, default_branch, tags, local_path, last_updated)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
             ON CONFLICT(name) DO UPDATE SET
                full_name = excluded.full_name,
                status = excluded.status,
                default_branch = excluded.default_branch,
                tags = excluded.tags,
                local_path = excluded.local_path,
                last_updated = excluded.last_updated",
            params![
                repo.name,
                repo.full_name,
                status,
                repo.default_branch,
                tags,
                repo.local_path,
                now,
            ],
        )?;
        Ok(())
    }

    pub fn get_all_repos(&self) -> Result<Vec<RepoNode>> {
        let mut stmt = self.conn.prepare(
            "SELECT name, full_name, status, default_branch, tags, local_path FROM repos",
        )?;

        let repos = stmt
            .query_map([], |row| {
                let status_str: String = row.get(2)?;
                let tags_str: String = row.get(4)?;
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    status_str,
                    row.get::<_, String>(3)?,
                    tags_str,
                    row.get::<_, Option<String>>(5)?,
                ))
            })?
            .filter_map(|r| r.ok())
            .map(
                |(name, full_name, status_str, default_branch, tags_str, local_path)| {
                    let status: RepoStatus =
                        serde_json::from_str(&status_str).unwrap_or(RepoStatus::UpToDate);
                    let tags: Vec<String> = serde_json::from_str(&tags_str).unwrap_or_default();
                    RepoNode {
                        name,
                        full_name,
                        status,
                        default_branch,
                        tags,
                        local_path,
                    }
                },
            )
            .collect();

        Ok(repos)
    }

    // === Edges ===

    pub fn upsert_edge(&self, edge: &DependencyEdge) -> Result<()> {
        let dep_type = serde_json::to_string(&edge.dep_type)?;

        self.conn.execute(
            "INSERT INTO edges (from_repo, to_repo, dep_type, current_commit, latest_commit, is_stale)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)
             ON CONFLICT(from_repo, to_repo) DO UPDATE SET
                dep_type = excluded.dep_type,
                current_commit = excluded.current_commit,
                latest_commit = excluded.latest_commit,
                is_stale = excluded.is_stale",
            params![
                edge.from_repo,
                edge.to_repo,
                dep_type,
                edge.current_commit,
                edge.latest_commit,
                edge.is_stale as i32,
            ],
        )?;
        Ok(())
    }

    pub fn get_all_edges(&self) -> Result<Vec<DependencyEdge>> {
        let mut stmt = self.conn.prepare(
            "SELECT from_repo, to_repo, dep_type, current_commit, latest_commit, is_stale FROM edges",
        )?;

        let edges = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                    row.get::<_, String>(3)?,
                    row.get::<_, String>(4)?,
                    row.get::<_, i32>(5)?,
                ))
            })?
            .filter_map(|r| r.ok())
            .map(|(from, to, dt, cur, lat, stale)| {
                let dep_type: DepType = serde_json::from_str(&dt).unwrap_or(DepType::Submodule);
                DependencyEdge {
                    from_repo: from,
                    to_repo: to,
                    dep_type,
                    current_commit: cur,
                    latest_commit: lat,
                    is_stale: stale != 0,
                }
            })
            .collect();

        Ok(edges)
    }

    // === Events ===

    pub fn insert_event(&self, event: &Event) -> Result<()> {
        let event_type = serde_json::to_string(&event.event_type)?;

        self.conn.execute(
            "INSERT OR IGNORE INTO events (id, event_type, repo_name, description, url, timestamp)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![
                event.id,
                event_type,
                event.repo_name,
                event.description,
                event.url,
                event.timestamp,
            ],
        )?;
        Ok(())
    }

    pub fn query_events(&self, filter: &EventFilter) -> Result<Vec<Event>> {
        let mut sql =
            "SELECT id, event_type, repo_name, description, url, timestamp FROM events WHERE 1=1"
                .to_string();
        let mut param_values: Vec<Box<dyn rusqlite::types::ToSql>> = Vec::new();

        if let Some(ref repos) = filter.repo_names {
            if !repos.is_empty() {
                let placeholders: Vec<String> = repos
                    .iter()
                    .enumerate()
                    .map(|(i, _)| format!("?{}", i + 1))
                    .collect();
                sql.push_str(&format!(" AND repo_name IN ({})", placeholders.join(", ")));
                for r in repos {
                    param_values.push(Box::new(r.clone()));
                }
            }
        }

        if let Some(ref types) = filter.event_types {
            if !types.is_empty() {
                let offset = param_values.len();
                let placeholders: Vec<String> = types
                    .iter()
                    .enumerate()
                    .map(|(i, _)| format!("?{}", offset + i + 1))
                    .collect();
                sql.push_str(&format!(" AND event_type IN ({})", placeholders.join(", ")));
                for t in types {
                    // Wrap in quotes to match JSON-serialized enum format
                    param_values.push(Box::new(format!("\"{t}\"")));
                }
            }
        }

        if let Some(ref since) = filter.since {
            let idx = param_values.len() + 1;
            sql.push_str(&format!(" AND timestamp >= ?{idx}"));
            param_values.push(Box::new(since.clone()));
        }

        sql.push_str(" ORDER BY timestamp DESC");

        if let Some(limit) = filter.limit {
            let idx = param_values.len() + 1;
            sql.push_str(&format!(" LIMIT ?{idx}"));
            param_values.push(Box::new(limit as i64));
        }

        let params_refs: Vec<&dyn rusqlite::types::ToSql> =
            param_values.iter().map(|p| p.as_ref()).collect();

        let mut stmt = self.conn.prepare(&sql)?;
        let events = stmt
            .query_map(params_refs.as_slice(), |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                    row.get::<_, String>(3)?,
                    row.get::<_, Option<String>>(4)?,
                    row.get::<_, String>(5)?,
                ))
            })?
            .filter_map(|r| r.ok())
            .map(|(id, et, repo, desc, url, ts)| {
                let event_type: EventType = serde_json::from_str(&et).unwrap_or(EventType::Push);
                Event {
                    id,
                    event_type,
                    repo_name: repo,
                    description: desc,
                    url,
                    timestamp: ts,
                }
            })
            .collect();

        Ok(events)
    }

    // === Cascade History ===

    pub fn store_cascade(&self, result: &CascadeResult) -> Result<()> {
        let status = serde_json::to_string(&result.status)?;
        let prs = serde_json::to_string(&result.created_prs)?;
        let now = chrono::Utc::now().to_rfc3339();
        let completed = if result.status != OperationStatus::Failed {
            Some(now.clone())
        } else {
            None
        };

        self.conn.execute(
            "INSERT OR REPLACE INTO cascade_history (cascade_id, trigger_repo, status, created_prs, created_at, completed_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![
                result.cascade_id,
                result
                    .created_prs
                    .first()
                    .map(|p| p.repo.as_str())
                    .unwrap_or("unknown"),
                status,
                prs,
                now,
                completed,
            ],
        )?;
        Ok(())
    }

    pub fn get_cascade(&self, cascade_id: &str) -> Result<Option<CascadeResult>> {
        let mut stmt = self.conn.prepare(
            "SELECT cascade_id, status, created_prs, trigger_repo FROM cascade_history WHERE cascade_id = ?1",
        )?;

        let result = stmt
            .query_map(params![cascade_id], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                ))
            })?
            .filter_map(|r| r.ok())
            .next();

        match result {
            Some((id, status_str, prs_str)) => {
                let status: OperationStatus =
                    serde_json::from_str(&status_str).unwrap_or(OperationStatus::Failed);
                let prs: Vec<CreatedPr> = serde_json::from_str(&prs_str).unwrap_or_default();

                Ok(Some(CascadeResult {
                    cascade_id: id,
                    created_prs: prs,
                    status,
                    error: None,
                }))
            }
            None => Ok(None),
        }
    }

    // === App Settings ===

    pub fn save_workspace_path(&self, path: &str) -> Result<()> {
        self.conn.execute(
            "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('workspace_path', ?1)",
            [path],
        )?;
        Ok(())
    }

    pub fn get_workspace_path(&self) -> Result<Option<String>> {
        let mut stmt = self
            .conn
            .prepare("SELECT value FROM app_settings WHERE key = 'workspace_path'")?;
        let result = stmt.query_row([], |row| row.get(0)).optional()?;
        Ok(result)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_db() -> Database {
        Database::open_in_memory().unwrap()
    }

    fn sample_repo(name: &str) -> RepoNode {
        RepoNode {
            name: name.to_string(),
            full_name: format!("org/{name}"),
            status: RepoStatus::UpToDate,
            default_branch: "main".to_string(),
            tags: vec!["core".to_string()],
            local_path: Some(format!("./{name}")),
        }
    }

    fn sample_edge(from: &str, to: &str, stale: bool) -> DependencyEdge {
        DependencyEdge {
            from_repo: from.to_string(),
            to_repo: to.to_string(),
            dep_type: DepType::Submodule,
            current_commit: "aaa111".to_string(),
            latest_commit: if stale {
                "bbb222".to_string()
            } else {
                "aaa111".to_string()
            },
            is_stale: stale,
        }
    }

    fn sample_event(id: &str, repo: &str, event_type: EventType) -> Event {
        Event {
            id: id.to_string(),
            event_type,
            repo_name: repo.to_string(),
            description: format!("Event {id}"),
            url: None,
            timestamp: "2025-01-20T10:00:00Z".to_string(),
        }
    }

    #[test]
    fn should_init_creates_tables() {
        let db = test_db();
        let tables: Vec<String> = db
            .conn()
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
    fn should_upsert_repos_insert_then_update() {
        let db = test_db();

        let repo = sample_repo("repo-a");
        db.upsert_repo(&repo).unwrap();

        let repos = db.get_all_repos().unwrap();
        assert_eq!(repos.len(), 1);
        assert_eq!(repos[0].name, "repo-a");
        assert_eq!(repos[0].status, RepoStatus::UpToDate);

        // Update status
        let updated = RepoNode {
            status: RepoStatus::CiFailing,
            ..repo
        };
        db.upsert_repo(&updated).unwrap();

        let repos = db.get_all_repos().unwrap();
        assert_eq!(repos.len(), 1);
        assert_eq!(repos[0].status, RepoStatus::CiFailing);
    }

    #[test]
    fn should_upsert_edges_with_staleness() {
        let db = test_db();

        let edge = sample_edge("repo-a", "repo-b", false);
        db.upsert_edge(&edge).unwrap();

        let edges = db.get_all_edges().unwrap();
        assert_eq!(edges.len(), 1);
        assert!(!edges[0].is_stale);

        // Mark as stale
        let stale_edge = sample_edge("repo-a", "repo-b", true);
        db.upsert_edge(&stale_edge).unwrap();

        let edges = db.get_all_edges().unwrap();
        assert_eq!(edges.len(), 1);
        assert!(edges[0].is_stale);
        assert_eq!(edges[0].latest_commit, "bbb222");
    }

    #[test]
    fn should_insert_and_query_events_with_filters() {
        let db = test_db();

        db.insert_event(&Event {
            id: "e1".to_string(),
            event_type: EventType::Push,
            repo_name: "repo-a".to_string(),
            description: "push".to_string(),
            url: None,
            timestamp: "2025-01-20T10:00:00Z".to_string(),
        })
        .unwrap();

        db.insert_event(&Event {
            id: "e2".to_string(),
            event_type: EventType::PrOpened,
            repo_name: "repo-b".to_string(),
            description: "pr opened".to_string(),
            url: None,
            timestamp: "2025-01-20T11:00:00Z".to_string(),
        })
        .unwrap();

        db.insert_event(&Event {
            id: "e3".to_string(),
            event_type: EventType::Push,
            repo_name: "repo-a".to_string(),
            description: "another push".to_string(),
            url: None,
            timestamp: "2025-01-20T12:00:00Z".to_string(),
        })
        .unwrap();

        // No filter: all events, most recent first
        let all = db.query_events(&EventFilter::default()).unwrap();
        assert_eq!(all.len(), 3);
        assert_eq!(all[0].id, "e3");

        // Filter by repo
        let repo_a = db
            .query_events(&EventFilter {
                repo_names: Some(vec!["repo-a".to_string()]),
                ..Default::default()
            })
            .unwrap();
        assert_eq!(repo_a.len(), 2);

        // Filter by type
        let pushes = db
            .query_events(&EventFilter {
                event_types: Some(vec!["push".to_string()]),
                ..Default::default()
            })
            .unwrap();
        assert_eq!(pushes.len(), 2);

        // Filter by since
        let recent = db
            .query_events(&EventFilter {
                since: Some("2025-01-20T11:00:00Z".to_string()),
                ..Default::default()
            })
            .unwrap();
        assert_eq!(recent.len(), 2);

        // Limit
        let limited = db
            .query_events(&EventFilter {
                limit: Some(1),
                ..Default::default()
            })
            .unwrap();
        assert_eq!(limited.len(), 1);
    }

    #[test]
    fn should_deduplicate_events_on_insert() {
        let db = test_db();
        let event = sample_event("e1", "repo-a", EventType::Push);

        db.insert_event(&event).unwrap();
        db.insert_event(&event).unwrap(); // should not error or duplicate

        let events = db.query_events(&EventFilter::default()).unwrap();
        assert_eq!(events.len(), 1);
    }

    #[test]
    fn should_store_and_retrieve_cascade_history() {
        let db = test_db();

        let result = CascadeResult {
            cascade_id: "cascade-1".to_string(),
            created_prs: vec![CreatedPr {
                repo: "repo-b".to_string(),
                pr_number: 42,
                pr_url: "https://github.com/org/repo-b/pull/42".to_string(),
            }],
            status: OperationStatus::Success,
            error: None,
        };

        db.store_cascade(&result).unwrap();

        let retrieved = db.get_cascade("cascade-1").unwrap();
        assert!(retrieved.is_some());
        let retrieved = retrieved.unwrap();
        assert_eq!(retrieved.cascade_id, "cascade-1");
        assert_eq!(retrieved.status, OperationStatus::Success);
        assert_eq!(retrieved.created_prs.len(), 1);
        assert_eq!(retrieved.created_prs[0].pr_number, 42);
    }

    #[test]
    fn should_return_none_for_unknown_cascade() {
        let db = test_db();
        let result = db.get_cascade("nonexistent").unwrap();
        assert!(result.is_none());
    }

    #[test]
    fn should_save_and_get_workspace_path() {
        let db = test_db();
        db.save_workspace_path("C:/Users/me/workspace").unwrap();
        let path = db.get_workspace_path().unwrap();
        assert_eq!(path, Some("C:/Users/me/workspace".to_string()));
    }

    #[test]
    fn should_return_none_when_no_workspace_path() {
        let db = test_db();
        let path = db.get_workspace_path().unwrap();
        assert_eq!(path, None);
    }

    #[test]
    fn should_overwrite_workspace_path() {
        let db = test_db();
        db.save_workspace_path("C:/old/path").unwrap();
        db.save_workspace_path("C:/new/path").unwrap();
        let path = db.get_workspace_path().unwrap();
        assert_eq!(path, Some("C:/new/path".to_string()));
    }
}
