use std::collections::HashMap;
use std::path::Path;

use anyhow::Result;

use crate::config::matches_exclude;
use crate::types::{ConstellationConfig, DepType, DependencyEdge, RepoNode, RepoStatus};

use super::gitmodules::{scan_gitmodules, DiscoveredDep};

/// Result of workspace discovery: merged repos from gitmodules + org + config.
#[derive(Debug, Clone)]
pub struct DiscoveryResult {
    pub repos: Vec<RepoNode>,
    pub edges: Vec<DependencyEdge>,
}

/// Discover repos and edges from the workspace, GitHub org, and config.
pub fn discover_workspace(
    workspace_path: &Path,
    org_repos: &[RepoNode],
    config: &ConstellationConfig,
) -> Result<DiscoveryResult> {
    let mut repos_map: HashMap<String, RepoNode> = HashMap::new();
    let mut edges = Vec::new();

    // 1. Scan gitmodules if enabled
    if config.discovery.scan_gitmodules {
        let deps = scan_gitmodules(workspace_path)?;
        add_gitmodules_repos(&deps, &mut repos_map, &mut edges);
    }

    // 2. Merge org repos if scan_org_repos enabled
    if config.discovery.scan_org_repos {
        for repo in org_repos {
            if matches_exclude(&repo.name, &config.discovery.exclude) {
                continue;
            }
            repos_map
                .entry(repo.name.clone())
                .or_insert_with(|| repo.clone());
        }
    }

    // 3. Apply config overrides
    apply_config_overrides(config, &mut repos_map, &mut edges);

    // 4. Exclude filtered repos
    let exclude_patterns = &config.discovery.exclude;
    repos_map.retain(|name, _| !matches_exclude(name, exclude_patterns));
    edges.retain(|e| {
        !matches_exclude(&e.from_repo, exclude_patterns)
            && !matches_exclude(&e.to_repo, exclude_patterns)
    });

    Ok(DiscoveryResult {
        repos: repos_map.into_values().collect(),
        edges,
    })
}

fn add_gitmodules_repos(
    deps: &[DiscoveredDep],
    repos_map: &mut HashMap<String, RepoNode>,
    edges: &mut Vec<DependencyEdge>,
) {
    for dep in deps {
        // Ensure parent exists in repos
        repos_map
            .entry(dep.parent.clone())
            .or_insert_with(|| RepoNode {
                name: dep.parent.clone(),
                full_name: dep.parent.clone(),
                status: RepoStatus::UpToDate,
                default_branch: "main".to_string(),
                tags: Vec::new(),
                local_path: None,
            });

        // Ensure child exists in repos
        repos_map
            .entry(dep.child.clone())
            .or_insert_with(|| RepoNode {
                name: dep.child.clone(),
                full_name: dep.child.clone(),
                status: RepoStatus::UpToDate,
                default_branch: "main".to_string(),
                tags: Vec::new(),
                local_path: Some(dep.child_path.clone()),
            });

        // Add dependency edge
        edges.push(DependencyEdge {
            from_repo: dep.parent.clone(),
            to_repo: dep.child.clone(),
            dep_type: DepType::Submodule,
            current_commit: String::new(),
            latest_commit: String::new(),
            is_stale: false,
        });
    }
}

fn apply_config_overrides(
    config: &ConstellationConfig,
    repos_map: &mut HashMap<String, RepoNode>,
    edges: &mut Vec<DependencyEdge>,
) {
    for (name, repo_config) in &config.repos {
        // Ensure repo exists in map
        let repo = repos_map.entry(name.clone()).or_insert_with(|| RepoNode {
            name: name.clone(),
            full_name: format!("{}/{}", config.workspace.github_org, name),
            status: RepoStatus::UpToDate,
            default_branch: config.workspace.default_branch.clone(),
            tags: Vec::new(),
            local_path: None,
        });

        // Apply overrides
        if let Some(ref path) = repo_config.path {
            repo.local_path = Some(path.clone());
        }
        if let Some(ref branch) = repo_config.default_branch {
            repo.default_branch = branch.clone();
        }
        if let Some(ref tags) = repo_config.tags {
            repo.tags = tags.clone();
        }

        // Add manual dependency edges
        if let Some(ref depends_on) = repo_config.depends_on {
            for dep_name in depends_on {
                let already_exists = edges
                    .iter()
                    .any(|e| e.from_repo == *name && e.to_repo == *dep_name);

                if !already_exists {
                    edges.push(DependencyEdge {
                        from_repo: name.clone(),
                        to_repo: dep_name.clone(),
                        dep_type: DepType::Manual,
                        current_commit: String::new(),
                        latest_commit: String::new(),
                        is_stale: false,
                    });
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::*;
    use std::collections::HashMap;
    use std::fs;
    use tempfile::TempDir;

    fn minimal_config() -> ConstellationConfig {
        ConstellationConfig {
            workspace: WorkspaceConfig {
                name: "test".to_string(),
                github_org: "org".to_string(),
                default_branch: "main".to_string(),
            },
            discovery: DiscoveryConfig {
                scan_gitmodules: true,
                scan_org_repos: false,
                exclude: Vec::new(),
            },
            repos: HashMap::new(),
            cascade: CascadeConfig::default(),
            notifications: NotificationConfig::default(),
        }
    }

    fn make_org_repo(name: &str) -> RepoNode {
        RepoNode {
            name: name.to_string(),
            full_name: format!("org/{name}"),
            status: RepoStatus::UpToDate,
            default_branch: "main".to_string(),
            tags: Vec::new(),
            local_path: None,
        }
    }

    #[test]
    fn should_discover_from_gitmodules() {
        let root = TempDir::new().unwrap();
        fs::write(
            root.path().join(".gitmodules"),
            r#"
[submodule "core-lib"]
    path = core-lib
    url = https://github.com/org/core-lib.git
[submodule "web-app"]
    path = web-app
    url = https://github.com/org/web-app.git
"#,
        )
        .unwrap();

        let config = minimal_config();
        let result = discover_workspace(root.path(), &[], &config).unwrap();

        // root + core-lib + web-app = 3 repos
        assert!(result.repos.len() >= 2);
        assert_eq!(result.edges.len(), 2);
    }

    #[test]
    fn should_exclude_patterns_filter_correctly() {
        let root = TempDir::new().unwrap();
        fs::write(
            root.path().join(".gitmodules"),
            r#"
[submodule "core-lib"]
    path = core-lib
    url = https://github.com/org/core-lib.git
[submodule "my-repo.wiki"]
    path = my-repo.wiki
    url = https://github.com/org/my-repo.wiki.git
"#,
        )
        .unwrap();

        let mut config = minimal_config();
        config.discovery.exclude = vec!["*.wiki".to_string()];

        let result = discover_workspace(root.path(), &[], &config).unwrap();

        let names: Vec<&str> = result.repos.iter().map(|r| r.name.as_str()).collect();
        assert!(!names.contains(&"my-repo.wiki"));
        assert!(result.edges.iter().all(|e| e.to_repo != "my-repo.wiki"));
    }

    #[test]
    fn should_merge_org_repos_with_gitmodules() {
        let root = TempDir::new().unwrap();
        fs::write(
            root.path().join(".gitmodules"),
            r#"
[submodule "core-lib"]
    path = core-lib
    url = https://github.com/org/core-lib.git
"#,
        )
        .unwrap();

        let org_repos = vec![make_org_repo("core-lib"), make_org_repo("api-service")];

        let mut config = minimal_config();
        config.discovery.scan_org_repos = true;

        let result = discover_workspace(root.path(), &org_repos, &config).unwrap();

        let names: Vec<&str> = result.repos.iter().map(|r| r.name.as_str()).collect();
        assert!(names.contains(&"core-lib"));
        assert!(names.contains(&"api-service"));
    }

    #[test]
    fn should_apply_config_overrides() {
        let root = TempDir::new().unwrap();

        let mut config = minimal_config();
        config.repos.insert(
            "web-app".to_string(),
            RepoConfig {
                path: Some("./web-app".to_string()),
                depends_on: Some(vec!["core-lib".to_string()]),
                default_branch: Some("develop".to_string()),
                tags: Some(vec!["frontend".to_string()]),
            },
        );

        let result = discover_workspace(root.path(), &[], &config).unwrap();

        let web_app = result.repos.iter().find(|r| r.name == "web-app").unwrap();
        assert_eq!(web_app.default_branch, "develop");
        assert_eq!(web_app.tags, vec!["frontend"]);
        assert_eq!(web_app.local_path, Some("./web-app".to_string()));

        // Manual dependency edge
        let manual_edge = result
            .edges
            .iter()
            .find(|e| e.from_repo == "web-app" && e.to_repo == "core-lib");
        assert!(manual_edge.is_some());
        assert_eq!(manual_edge.unwrap().dep_type, DepType::Manual);
    }
}
