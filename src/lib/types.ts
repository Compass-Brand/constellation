// === Auth ===

export interface AuthStatus {
  authenticated: boolean;
  username: string | null;
  scopes: string[];
}

// === Graph ===

export interface RepoNode {
  name: string;
  full_name: string;
  status: "up_to_date" | "updates_available" | "ci_failing" | "prs_active";
  default_branch: string;
  tags: string[];
  local_path: string | null;
}

export interface DependencyEdge {
  from_repo: string;
  to_repo: string;
  dep_type: "submodule" | "package" | "manual";
  current_commit: string;
  latest_commit: string;
  is_stale: boolean;
}

export interface Graph {
  nodes: RepoNode[];
  edges: DependencyEdge[];
  last_updated: string;
}

// === Repo Detail ===

export interface RepoDetail {
  node: RepoNode;
  open_prs: PullRequest[];
  recent_commits: Commit[];
  upstream_deps: DependencyEdge[];
  downstream_deps: DependencyEdge[];
}

export interface PullRequest {
  number: number;
  title: string;
  state: "open" | "closed" | "merged";
  author: string;
  ci_status: "passing" | "failing" | "pending" | "none";
  url: string;
  labels: string[];
  created_at: string;
  updated_at: string;
}

export interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

// === Events ===

export type EventType =
  | "push"
  | "pr_opened"
  | "pr_merged"
  | "pr_closed"
  | "ci_pass"
  | "ci_fail"
  | "drift_detected"
  | "cascade_started"
  | "cascade_completed";

export interface Event {
  id: string;
  event_type: EventType;
  repo_name: string;
  description: string;
  url: string | null;
  timestamp: string;
}

export interface EventFilter {
  repo_names?: string[];
  event_types?: string[];
  since?: string;
  limit?: number;
}

// === Cascade ===

export interface CascadePath {
  from_repo: string;
  to_repo: string;
  branch_name: string;
  pr_title: string;
}

export interface CascadePreview {
  cascade_id: string;
  trigger_repo: string;
  paths: CascadePath[];
  total_prs: number;
}

export interface CascadeResult {
  cascade_id: string;
  created_prs: CreatedPr[];
  status: "success" | "partial" | "failed";
  error?: string;
}

export interface CreatedPr {
  repo: string;
  pr_number: number;
  pr_url: string;
}

// === Batch / Drift ===

export interface DriftInfo {
  repo_name: string;
  dependency: string;
  commits_behind: number;
  time_behind_hours: number;
  upstream_ci_status: "passing" | "failing" | "pending";
}

export interface BatchPreview {
  batch_id: string;
  promotions: CascadePath[];
  merge_order: string[];
  total_prs: number;
}

export interface BatchResult {
  batch_id: string;
  created_prs: CreatedPr[];
  status: "success" | "partial" | "failed";
  error?: string;
}

// === Onboarding ===

export interface OrgInfo {
  name: string;
  avatar_url: string;
}

export interface LocalScanResult {
  repos: string[];
  dependencies: Record<string, string[]>;
}

// === Config ===

export interface ConstellationConfig {
  workspace: {
    name: string;
    github_org: string;
    default_branch: string;
  };
  discovery: {
    scan_gitmodules: boolean;
    scan_org_repos: boolean;
    exclude: string[];
  };
  repos: Record<
    string,
    {
      path?: string;
      depends_on?: string[];
      default_branch?: string;
      tags?: string[];
    }
  >;
  cascade: {
    branch_prefix: string;
    pr_label: string;
    auto_delete_branch: boolean;
  };
  notifications: {
    on_drift: boolean;
    drift_threshold_hours: number;
  };
}
