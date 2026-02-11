use std::collections::{HashMap, HashSet};
use std::path::Path;

use tauri::State;

use crate::discovery::gitmodules::{scan_gitmodules, DiscoveredDep};
use crate::types::{LocalScanResult, OrgInfo, RepoNode};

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

fn deps_to_scan_result(deps: Vec<DiscoveredDep>) -> LocalScanResult {
    let mut repos = HashSet::new();
    let mut dependencies: HashMap<String, Vec<String>> = HashMap::new();

    for dep in deps {
        repos.insert(dep.parent.clone());
        repos.insert(dep.child.clone());
        dependencies.entry(dep.parent).or_default().push(dep.child);
    }

    LocalScanResult {
        repos: repos.into_iter().collect(),
        dependencies,
    }
}

#[tauri::command]
pub async fn scan_local_directory(path: String) -> Result<LocalScanResult, String> {
    let dir = Path::new(&path);
    if !dir.exists() {
        return Err(format!("directory not found: {path}"));
    }
    let deps = scan_gitmodules(dir).map_err(|e| e.to_string())?;
    Ok(deps_to_scan_result(deps))
}

#[tauri::command]
pub async fn save_workspace_path(
    path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.save_workspace_path(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_workspace_path(state: State<'_, AppState>) -> Result<Option<String>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_workspace_path().map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_dep(parent: &str, child: &str) -> DiscoveredDep {
        DiscoveredDep {
            parent: parent.to_string(),
            child: child.to_string(),
            child_path: format!("libs/{child}"),
            child_url: format!("https://github.com/org/{child}.git"),
        }
    }

    #[test]
    fn should_convert_empty_deps_to_empty_result() {
        let result = deps_to_scan_result(vec![]);
        assert!(result.repos.is_empty());
        assert!(result.dependencies.is_empty());
    }

    #[test]
    fn should_convert_deps_to_scan_result() {
        let deps = vec![
            make_dep("repo-b", "repo-a"),
            make_dep("repo-c", "repo-a"),
            make_dep("repo-c", "repo-b"),
        ];

        let result = deps_to_scan_result(deps);

        assert_eq!(result.repos.len(), 3);
        assert!(result.repos.contains(&"repo-a".to_string()));
        assert!(result.repos.contains(&"repo-b".to_string()));
        assert!(result.repos.contains(&"repo-c".to_string()));

        assert_eq!(result.dependencies["repo-b"], vec!["repo-a"]);

        let repo_c_deps = &result.dependencies["repo-c"];
        assert_eq!(repo_c_deps.len(), 2);
        assert!(repo_c_deps.contains(&"repo-a".to_string()));
        assert!(repo_c_deps.contains(&"repo-b".to_string()));
    }

    #[test]
    fn should_deduplicate_repos_in_scan_result() {
        let deps = vec![make_dep("parent", "child"), make_dep("parent", "other")];

        let result = deps_to_scan_result(deps);

        // parent, child, other = 3 unique repos
        assert_eq!(result.repos.len(), 3);
        // parent has 2 deps
        assert_eq!(result.dependencies["parent"].len(), 2);
    }
}
