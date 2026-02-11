use serde::{Deserialize, Serialize};

// === Auth ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AuthStatus {
    pub authenticated: bool,
    pub username: Option<String>,
    pub scopes: Vec<String>,
}

// === Graph ===

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum RepoStatus {
    UpToDate,
    UpdatesAvailable,
    CiFailing,
    PrsActive,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RepoNode {
    pub name: String,
    pub full_name: String,
    pub status: RepoStatus,
    pub default_branch: String,
    pub tags: Vec<String>,
    pub local_path: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum DepType {
    Submodule,
    Package,
    Manual,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DependencyEdge {
    pub from_repo: String,
    pub to_repo: String,
    pub dep_type: DepType,
    pub current_commit: String,
    pub latest_commit: String,
    pub is_stale: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Graph {
    pub nodes: Vec<RepoNode>,
    pub edges: Vec<DependencyEdge>,
    pub last_updated: String,
}

// === Repo Detail ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RepoDetail {
    pub node: RepoNode,
    pub open_prs: Vec<PullRequest>,
    pub recent_commits: Vec<Commit>,
    pub upstream_deps: Vec<DependencyEdge>,
    pub downstream_deps: Vec<DependencyEdge>,
}

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum PrState {
    Open,
    Closed,
    Merged,
}

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum CiStatus {
    Passing,
    Failing,
    Pending,
    None,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct PullRequest {
    pub number: u64,
    pub title: String,
    pub state: PrState,
    pub author: String,
    pub ci_status: CiStatus,
    pub url: String,
    pub labels: Vec<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Commit {
    pub sha: String,
    pub message: String,
    pub author: String,
    pub date: String,
    pub url: String,
}

// === Events ===

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum EventType {
    Push,
    PrOpened,
    PrMerged,
    PrClosed,
    CiPass,
    CiFail,
    DriftDetected,
    CascadeStarted,
    CascadeCompleted,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Event {
    pub id: String,
    pub event_type: EventType,
    pub repo_name: String,
    pub description: String,
    pub url: Option<String>,
    pub timestamp: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, Default)]
pub struct EventFilter {
    pub repo_names: Option<Vec<String>>,
    pub event_types: Option<Vec<String>>,
    pub since: Option<String>,
    pub limit: Option<u32>,
}

// === Cascade ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CascadePath {
    pub from_repo: String,
    pub to_repo: String,
    pub branch_name: String,
    pub pr_title: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CascadePreview {
    pub cascade_id: String,
    pub trigger_repo: String,
    pub paths: Vec<CascadePath>,
    pub total_prs: u32,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CreatedPr {
    pub repo: String,
    pub pr_number: u64,
    pub pr_url: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum OperationStatus {
    Success,
    Partial,
    Failed,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CascadeResult {
    pub cascade_id: String,
    pub created_prs: Vec<CreatedPr>,
    pub status: OperationStatus,
    pub error: Option<String>,
}

// === Batch / Drift ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DriftInfo {
    pub repo_name: String,
    pub dependency: String,
    pub commits_behind: u32,
    pub time_behind_hours: f64,
    pub upstream_ci_status: CiStatus,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct BatchPreview {
    pub batch_id: String,
    pub promotions: Vec<CascadePath>,
    pub merge_order: Vec<String>,
    pub total_prs: u32,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct BatchResult {
    pub batch_id: String,
    pub created_prs: Vec<CreatedPr>,
    pub status: OperationStatus,
    pub error: Option<String>,
}

// === Config ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ConstellationConfig {
    pub workspace: WorkspaceConfig,
    #[serde(default)]
    pub discovery: DiscoveryConfig,
    #[serde(default)]
    pub repos: std::collections::HashMap<String, RepoConfig>,
    #[serde(default)]
    pub cascade: CascadeConfig,
    #[serde(default)]
    pub notifications: NotificationConfig,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct WorkspaceConfig {
    pub name: String,
    #[serde(default)]
    pub github_org: String,
    #[serde(default = "default_branch")]
    pub default_branch: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DiscoveryConfig {
    #[serde(default = "default_true")]
    pub scan_gitmodules: bool,
    #[serde(default)]
    pub scan_org_repos: bool,
    #[serde(default)]
    pub exclude: Vec<String>,
}

impl Default for DiscoveryConfig {
    fn default() -> Self {
        Self {
            scan_gitmodules: true,
            scan_org_repos: false,
            exclude: Vec::new(),
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone, Default)]
pub struct RepoConfig {
    pub path: Option<String>,
    pub depends_on: Option<Vec<String>>,
    pub default_branch: Option<String>,
    pub tags: Option<Vec<String>>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CascadeConfig {
    #[serde(default = "default_branch_prefix")]
    pub branch_prefix: String,
    #[serde(default = "default_pr_label")]
    pub pr_label: String,
    #[serde(default)]
    pub auto_delete_branch: bool,
}

impl Default for CascadeConfig {
    fn default() -> Self {
        Self {
            branch_prefix: default_branch_prefix(),
            pr_label: default_pr_label(),
            auto_delete_branch: false,
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct NotificationConfig {
    #[serde(default = "default_true")]
    pub on_drift: bool,
    #[serde(default = "default_drift_threshold")]
    pub drift_threshold_hours: f64,
}

impl Default for NotificationConfig {
    fn default() -> Self {
        Self {
            on_drift: true,
            drift_threshold_hours: default_drift_threshold(),
        }
    }
}

fn default_branch() -> String {
    "main".to_string()
}

fn default_branch_prefix() -> String {
    "constellation/".to_string()
}

fn default_pr_label() -> String {
    "constellation".to_string()
}

fn default_drift_threshold() -> f64 {
    24.0
}

fn default_true() -> bool {
    true
}

// === Onboarding ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OrgInfo {
    pub name: String,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LocalScanResult {
    pub repos: Vec<String>,
    pub dependencies: std::collections::HashMap<String, Vec<String>>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_serialize_repo_status_as_snake_case() {
        let status = RepoStatus::UpToDate;
        let json = serde_json::to_string(&status).unwrap();
        assert_eq!(json, "\"up_to_date\"");
    }

    #[test]
    fn should_serialize_dep_type_as_snake_case() {
        let dep = DepType::Submodule;
        let json = serde_json::to_string(&dep).unwrap();
        assert_eq!(json, "\"submodule\"");
    }

    #[test]
    fn should_serialize_event_type_as_snake_case() {
        let evt = EventType::PrOpened;
        let json = serde_json::to_string(&evt).unwrap();
        assert_eq!(json, "\"pr_opened\"");
    }

    #[test]
    fn should_serialize_ci_status_as_snake_case() {
        let ci = CiStatus::Passing;
        let json = serde_json::to_string(&ci).unwrap();
        assert_eq!(json, "\"passing\"");
    }

    #[test]
    fn should_deserialize_graph_from_json() {
        let json = r#"{
            "nodes": [{
                "name": "repo-a",
                "full_name": "Org/repo-a",
                "status": "up_to_date",
                "default_branch": "main",
                "tags": ["core"],
                "local_path": null
            }],
            "edges": [],
            "last_updated": "2025-01-01T00:00:00Z"
        }"#;
        let graph: Graph = serde_json::from_str(json).unwrap();
        assert_eq!(graph.nodes.len(), 1);
        assert_eq!(graph.nodes[0].name, "repo-a");
        assert_eq!(graph.nodes[0].status, RepoStatus::UpToDate);
    }

    #[test]
    fn should_serialize_org_info() {
        let org = OrgInfo {
            name: "Compass-Brand".to_string(),
            avatar_url: "https://avatars.githubusercontent.com/u/123".to_string(),
        };
        let json = serde_json::to_string(&org).unwrap();
        assert!(json.contains("Compass-Brand"));
        assert!(json.contains("avatar_url"));

        let deserialized: OrgInfo = serde_json::from_str(&json).unwrap();
        assert_eq!(deserialized.name, "Compass-Brand");
    }

    #[test]
    fn should_serialize_local_scan_result() {
        let mut dependencies = std::collections::HashMap::new();
        dependencies.insert("repo-b".to_string(), vec!["repo-a".to_string()]);

        let result = LocalScanResult {
            repos: vec!["repo-a".to_string(), "repo-b".to_string()],
            dependencies,
        };
        let json = serde_json::to_string(&result).unwrap();
        let deserialized: LocalScanResult = serde_json::from_str(&json).unwrap();
        assert_eq!(deserialized.repos.len(), 2);
        assert_eq!(deserialized.dependencies["repo-b"], vec!["repo-a"]);
    }

    #[test]
    fn should_deserialize_config_with_defaults() {
        let toml_str = r#"
            [workspace]
            name = "test-workspace"
        "#;
        let config: ConstellationConfig = toml::from_str(toml_str).unwrap();
        assert_eq!(config.workspace.name, "test-workspace");
        assert_eq!(config.workspace.default_branch, "main");
        assert!(config.discovery.scan_gitmodules);
        assert!(!config.discovery.scan_org_repos);
        assert_eq!(config.cascade.branch_prefix, "constellation/");
    }
}
