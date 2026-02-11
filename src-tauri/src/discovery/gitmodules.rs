use std::collections::HashMap;
use std::path::Path;

use anyhow::{Context, Result};

/// A parsed submodule entry from .gitmodules.
#[derive(Debug, Clone)]
pub struct SubmoduleEntry {
    pub name: String,
    pub path: String,
    pub url: String,
}

/// Represents a discovered dependency: parent repo depends on child repo.
#[derive(Debug, Clone)]
pub struct DiscoveredDep {
    pub parent: String,
    pub child: String,
    pub child_path: String,
    pub child_url: String,
}

/// Parse a .gitmodules file and return submodule entries.
pub fn parse_gitmodules(content: &str) -> Vec<SubmoduleEntry> {
    let mut entries = Vec::new();
    let mut current_name: Option<String> = None;
    let mut current_path: Option<String> = None;
    let mut current_url: Option<String> = None;

    for line in content.lines() {
        let trimmed = line.trim();

        if let Some(rest) = trimmed.strip_prefix("[submodule \"") {
            // Flush previous entry
            flush_entry(
                &mut entries,
                &mut current_name,
                &mut current_path,
                &mut current_url,
            );
            current_name = rest.strip_suffix("\"]").map(|s| s.to_string());
        } else if let Some(rest) = trimmed.strip_prefix("path = ") {
            current_path = Some(rest.to_string());
        } else if let Some(rest) = trimmed.strip_prefix("url = ") {
            current_url = Some(rest.to_string());
        }
    }

    // Flush last entry
    flush_entry(
        &mut entries,
        &mut current_name,
        &mut current_path,
        &mut current_url,
    );

    entries
}

fn flush_entry(
    entries: &mut Vec<SubmoduleEntry>,
    name: &mut Option<String>,
    path: &mut Option<String>,
    url: &mut Option<String>,
) {
    if let (Some(n), Some(p), Some(u)) = (name.take(), path.take(), url.take()) {
        entries.push(SubmoduleEntry {
            name: n,
            path: p,
            url: u,
        });
    }
}

/// Extract the repo name from a GitHub URL.
/// Handles both HTTPS and SSH formats.
fn repo_name_from_url(url: &str) -> Option<String> {
    let cleaned = url.trim_end_matches(".git");

    // SSH: git@github.com:org/repo
    if let Some(rest) = cleaned.strip_prefix("git@github.com:") {
        return rest.split('/').next_back().map(|s| s.to_string());
    }

    // HTTPS: https://github.com/org/repo
    if cleaned.contains("github.com") {
        return cleaned.split('/').next_back().map(|s| s.to_string());
    }

    // Fallback: last path segment
    cleaned.split('/').next_back().map(|s| s.to_string())
}

/// Scan .gitmodules recursively starting from workspace root.
/// Returns all discovered dependencies across the workspace.
pub fn scan_gitmodules(workspace_root: &Path) -> Result<Vec<DiscoveredDep>> {
    let mut all_deps = Vec::new();
    let mut visited = HashMap::new();

    scan_dir_recursive(workspace_root, &mut all_deps, &mut visited)?;

    Ok(all_deps)
}

fn scan_dir_recursive(
    dir: &Path,
    deps: &mut Vec<DiscoveredDep>,
    visited: &mut HashMap<String, bool>,
) -> Result<()> {
    let gitmodules_path = dir.join(".gitmodules");

    if !gitmodules_path.exists() {
        // No .gitmodules at this level — scan immediate children
        scan_immediate_children(dir, deps, visited)?;
        return Ok(());
    }

    let dir_key = dir.to_string_lossy().to_string();
    if visited.contains_key(&dir_key) {
        return Ok(());
    }
    visited.insert(dir_key, true);

    let parent_name = dir
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| "root".to_string());

    let content = std::fs::read_to_string(&gitmodules_path)
        .with_context(|| format!("failed to read {}", gitmodules_path.display()))?;

    let entries = parse_gitmodules(&content);

    for entry in &entries {
        let child_name = repo_name_from_url(&entry.url).unwrap_or_else(|| entry.name.clone());

        deps.push(DiscoveredDep {
            parent: parent_name.clone(),
            child: child_name,
            child_path: entry.path.clone(),
            child_url: entry.url.clone(),
        });

        // Recurse into submodule directory
        let submodule_dir = dir.join(&entry.path);
        if submodule_dir.exists() && submodule_dir.is_dir() {
            scan_dir_recursive(&submodule_dir, deps, visited)?;
        }
    }

    Ok(())
}

/// When a directory has no .gitmodules, check its immediate children for .gitmodules files.
/// This handles the case where the user selects a parent workspace directory
/// that contains repo directories with their own submodules.
fn scan_immediate_children(
    dir: &Path,
    deps: &mut Vec<DiscoveredDep>,
    visited: &mut HashMap<String, bool>,
) -> Result<()> {
    let entries = match std::fs::read_dir(dir) {
        Ok(entries) => entries,
        Err(_) => return Ok(()),
    };

    for entry in entries {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };
        let child_path = entry.path();
        if child_path.is_dir() {
            scan_dir_recursive(&child_path, deps, visited)?;
        }
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::TempDir;

    #[test]
    fn should_parse_gitmodules_with_three_submodules() {
        let content = r#"
[submodule "core-lib"]
    path = libs/core-lib
    url = https://github.com/org/core-lib.git

[submodule "shared-utils"]
    path = libs/shared-utils
    url = git@github.com:org/shared-utils.git

[submodule "web-components"]
    path = packages/web-components
    url = https://github.com/org/web-components
"#;

        let entries = parse_gitmodules(content);
        assert_eq!(entries.len(), 3);

        assert_eq!(entries[0].name, "core-lib");
        assert_eq!(entries[0].path, "libs/core-lib");
        assert!(entries[0].url.contains("core-lib"));

        assert_eq!(entries[1].name, "shared-utils");
        assert_eq!(entries[1].path, "libs/shared-utils");

        assert_eq!(entries[2].name, "web-components");
        assert_eq!(entries[2].path, "packages/web-components");
    }

    #[test]
    fn should_scan_recursive_nested_submodules() {
        let root = TempDir::new().unwrap();
        let root_path = root.path();

        // Root .gitmodules
        fs::write(
            root_path.join(".gitmodules"),
            r#"
[submodule "child-a"]
    path = child-a
    url = https://github.com/org/child-a.git
[submodule "child-b"]
    path = child-b
    url = https://github.com/org/child-b.git
"#,
        )
        .unwrap();

        // Create child-a with its own .gitmodules
        let child_a = root_path.join("child-a");
        fs::create_dir_all(&child_a).unwrap();
        fs::write(
            child_a.join(".gitmodules"),
            r#"
[submodule "grandchild-x"]
    path = grandchild-x
    url = https://github.com/org/grandchild-x.git
"#,
        )
        .unwrap();

        // Create child-b (no nested submodules)
        fs::create_dir_all(root_path.join("child-b")).unwrap();

        let deps = scan_gitmodules(root_path).unwrap();

        // Root has 2 deps, child-a has 1 nested dep = 3 total
        assert_eq!(deps.len(), 3);

        let root_name = root_path.file_name().unwrap().to_string_lossy();
        let root_deps: Vec<_> = deps
            .iter()
            .filter(|d| d.parent == root_name.as_ref())
            .collect();
        assert_eq!(root_deps.len(), 2);

        let child_a_deps: Vec<_> = deps.iter().filter(|d| d.parent == "child-a").collect();
        assert_eq!(child_a_deps.len(), 1);
        assert_eq!(child_a_deps[0].child, "grandchild-x");
    }

    #[test]
    fn should_extract_repo_names_from_urls() {
        assert_eq!(
            repo_name_from_url("https://github.com/org/my-repo.git"),
            Some("my-repo".to_string())
        );
        assert_eq!(
            repo_name_from_url("git@github.com:org/my-repo.git"),
            Some("my-repo".to_string())
        );
        assert_eq!(
            repo_name_from_url("https://github.com/org/my-repo"),
            Some("my-repo".to_string())
        );
    }

    #[test]
    fn should_handle_empty_gitmodules() {
        let entries = parse_gitmodules("");
        assert!(entries.is_empty());
    }

    #[test]
    fn should_handle_missing_gitmodules() {
        let dir = TempDir::new().unwrap();
        let deps = scan_gitmodules(dir.path()).unwrap();
        assert!(deps.is_empty());
    }

    #[test]
    fn should_discover_gitmodules_in_immediate_child_directories() {
        // Simulates workspace structure:
        // parent/              <-- user selects this (no .gitmodules here)
        // ├── child-repo/      <-- this has .gitmodules
        // │   ├── .gitmodules  (submodule "forge", submodule "engine")
        // │   ├── forge/
        // │   └── engine/
        // └── other-dir/       <-- no .gitmodules
        let root = TempDir::new().unwrap();
        let root_path = root.path();

        // Root has NO .gitmodules
        // Create child-repo with .gitmodules
        let child_repo = root_path.join("child-repo");
        fs::create_dir_all(&child_repo).unwrap();
        fs::write(
            child_repo.join(".gitmodules"),
            r#"
[submodule "forge"]
    path = forge
    url = https://github.com/org/forge.git
[submodule "engine"]
    path = engine
    url = https://github.com/org/engine.git
"#,
        )
        .unwrap();

        // Create submodule directories
        fs::create_dir_all(child_repo.join("forge")).unwrap();
        fs::create_dir_all(child_repo.join("engine")).unwrap();

        // Create another child dir with no .gitmodules
        fs::create_dir_all(root_path.join("other-dir")).unwrap();

        let deps = scan_gitmodules(root_path).unwrap();

        // child-repo has 2 submodules
        assert_eq!(deps.len(), 2);
        assert!(deps.iter().all(|d| d.parent == "child-repo"));

        let child_names: Vec<&str> = deps.iter().map(|d| d.child.as_str()).collect();
        assert!(child_names.contains(&"forge"));
        assert!(child_names.contains(&"engine"));
    }
}
