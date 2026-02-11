use std::path::{Path, PathBuf};

use anyhow::{Context, Result};
use thiserror::Error;

use crate::types::ConstellationConfig;

const CONFIG_FILENAME: &str = "constellation.toml";

#[derive(Debug, Error)]
pub enum ConfigError {
    #[error("scan_org_repos is enabled but github_org is not set")]
    MissingGithubOrg,
}

/// Load config from the given directory, falling back to git repo root.
/// Returns default config if no file is found.
pub fn load_config(start_dir: &Path) -> Result<ConstellationConfig> {
    let config_path = find_config_file(start_dir);

    match config_path {
        Some(path) => {
            let content = std::fs::read_to_string(&path)
                .with_context(|| format!("failed to read {}", path.display()))?;
            let config: ConstellationConfig =
                toml::from_str(&content).context("failed to parse constellation.toml")?;
            validate_config(&config)?;
            Ok(config)
        }
        None => Ok(default_config()),
    }
}

/// Search for constellation.toml in start_dir, then walk up to git repo root.
fn find_config_file(start_dir: &Path) -> Option<PathBuf> {
    let candidate = start_dir.join(CONFIG_FILENAME);
    if candidate.exists() {
        return Some(candidate);
    }

    if let Some(repo_root) = find_git_root(start_dir) {
        let candidate = repo_root.join(CONFIG_FILENAME);
        if candidate.exists() {
            return Some(candidate);
        }
    }

    None
}

/// Walk up from start_dir looking for a .git directory.
fn find_git_root(start_dir: &Path) -> Option<PathBuf> {
    let mut current = start_dir.to_path_buf();
    loop {
        if current.join(".git").exists() {
            return Some(current);
        }
        if !current.pop() {
            return None;
        }
    }
}

fn validate_config(config: &ConstellationConfig) -> Result<()> {
    if config.discovery.scan_org_repos && config.workspace.github_org.is_empty() {
        return Err(ConfigError::MissingGithubOrg.into());
    }
    Ok(())
}

fn default_config() -> ConstellationConfig {
    ConstellationConfig {
        workspace: crate::types::WorkspaceConfig {
            name: "default".to_string(),
            github_org: String::new(),
            default_branch: "main".to_string(),
        },
        discovery: Default::default(),
        repos: Default::default(),
        cascade: Default::default(),
        notifications: Default::default(),
    }
}

/// Check if a repo name matches any of the exclude glob patterns.
pub fn matches_exclude(repo_name: &str, exclude_patterns: &[String]) -> bool {
    exclude_patterns
        .iter()
        .any(|pattern| glob_match(pattern, repo_name))
}

fn glob_match(pattern: &str, text: &str) -> bool {
    let pattern = glob::Pattern::new(pattern);
    match pattern {
        Ok(p) => p.matches(text),
        Err(_) => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::TempDir;

    fn write_config(dir: &Path, content: &str) {
        fs::write(dir.join(CONFIG_FILENAME), content).unwrap();
    }

    #[test]
    fn should_parse_complete_config_file() {
        let dir = TempDir::new().unwrap();
        write_config(
            dir.path(),
            r#"
[workspace]
name = "compass-brand"
github_org = "Compass-Brand"
default_branch = "main"

[discovery]
scan_gitmodules = true
scan_org_repos = true
exclude = ["*.wiki", "archived-*"]

[repos.core-lib]
path = "./core-lib"
depends_on = []
tags = ["core"]

[repos.web-app]
path = "./web-app"
depends_on = ["core-lib"]
default_branch = "develop"
tags = ["frontend"]

[cascade]
branch_prefix = "constellation/"
pr_label = "auto-bump"
auto_delete_branch = true

[notifications]
on_drift = true
drift_threshold_hours = 12
"#,
        );

        let config = load_config(dir.path()).unwrap();
        assert_eq!(config.workspace.name, "compass-brand");
        assert_eq!(config.workspace.github_org, "Compass-Brand");
        assert!(config.discovery.scan_org_repos);
        assert_eq!(config.discovery.exclude.len(), 2);
        assert_eq!(config.repos.len(), 2);
        assert_eq!(
            config.repos["web-app"].depends_on.as_ref().unwrap(),
            &["core-lib"]
        );
        assert!(config.cascade.auto_delete_branch);
        assert_eq!(config.notifications.drift_threshold_hours, 12.0);
    }

    #[test]
    fn should_parse_minimal_config_with_defaults() {
        let dir = TempDir::new().unwrap();
        write_config(
            dir.path(),
            r#"
[workspace]
name = "minimal"
"#,
        );

        let config = load_config(dir.path()).unwrap();
        assert_eq!(config.workspace.name, "minimal");
        assert_eq!(config.workspace.default_branch, "main");
        assert!(config.discovery.scan_gitmodules);
        assert!(!config.discovery.scan_org_repos);
        assert_eq!(config.cascade.branch_prefix, "constellation/");
        assert_eq!(config.cascade.pr_label, "constellation");
        assert!(config.notifications.on_drift);
        assert_eq!(config.notifications.drift_threshold_hours, 24.0);
    }

    #[test]
    fn should_return_defaults_when_file_missing() {
        let dir = TempDir::new().unwrap();
        let config = load_config(dir.path()).unwrap();
        assert_eq!(config.workspace.name, "default");
        assert!(config.workspace.github_org.is_empty());
    }

    #[test]
    fn should_reject_scan_org_repos_without_github_org() {
        let dir = TempDir::new().unwrap();
        write_config(
            dir.path(),
            r#"
[workspace]
name = "bad-config"

[discovery]
scan_org_repos = true
"#,
        );

        let result = load_config(dir.path());
        assert!(result.is_err());
        let err = result.unwrap_err().to_string();
        assert!(err.contains("github_org"), "Error: {err}");
    }

    #[test]
    fn should_match_exclude_glob_patterns() {
        let patterns = vec!["*.wiki".to_string(), "archived-*".to_string()];
        assert!(matches_exclude("my-repo.wiki", &patterns));
        assert!(matches_exclude("archived-old-stuff", &patterns));
        assert!(!matches_exclude("active-repo", &patterns));
        assert!(!matches_exclude("wiki-docs", &patterns));
    }

    #[test]
    fn should_find_config_in_git_root() {
        let root = TempDir::new().unwrap();
        // Create .git marker
        fs::create_dir(root.path().join(".git")).unwrap();
        write_config(root.path(), "[workspace]\nname = \"from-root\"");

        // Create a subdirectory
        let subdir = root.path().join("packages").join("sub");
        fs::create_dir_all(&subdir).unwrap();

        let config = load_config(&subdir).unwrap();
        assert_eq!(config.workspace.name, "from-root");
    }
}
