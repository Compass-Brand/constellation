use crate::types::{CiStatus, DependencyEdge, PullRequest, RepoStatus};

/// Compute the aggregate status for a repo based on CI, PRs, and staleness.
pub fn compute_repo_status(
    ci_status: &CiStatus,
    open_prs: &[PullRequest],
    upstream_edges: &[&DependencyEdge],
) -> RepoStatus {
    // CI failing takes highest priority
    if *ci_status == CiStatus::Failing {
        return RepoStatus::CiFailing;
    }

    // Active PRs
    if !open_prs.is_empty() {
        return RepoStatus::PrsActive;
    }

    // Stale upstream dependencies mean updates are available
    let has_stale = upstream_edges.iter().any(|e| e.is_stale);
    if has_stale {
        return RepoStatus::UpdatesAvailable;
    }

    RepoStatus::UpToDate
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::DepType;

    fn make_edge(stale: bool) -> DependencyEdge {
        DependencyEdge {
            from_repo: "parent".to_string(),
            to_repo: "child".to_string(),
            dep_type: DepType::Submodule,
            current_commit: "aaa".to_string(),
            latest_commit: if stale {
                "bbb".to_string()
            } else {
                "aaa".to_string()
            },
            is_stale: stale,
        }
    }

    fn make_pr() -> PullRequest {
        PullRequest {
            number: 1,
            title: "test".to_string(),
            state: crate::types::PrState::Open,
            author: "user".to_string(),
            ci_status: CiStatus::None,
            url: String::new(),
            labels: Vec::new(),
            created_at: String::new(),
            updated_at: String::new(),
        }
    }

    #[test]
    fn should_return_up_to_date_when_all_clear() {
        let status = compute_repo_status(&CiStatus::Passing, &[], &[]);
        assert_eq!(status, RepoStatus::UpToDate);
    }

    #[test]
    fn should_return_ci_failing_when_ci_fails() {
        let status = compute_repo_status(&CiStatus::Failing, &[make_pr()], &[]);
        assert_eq!(status, RepoStatus::CiFailing);
    }

    #[test]
    fn should_return_prs_active_when_open_prs() {
        let status = compute_repo_status(&CiStatus::Passing, &[make_pr()], &[]);
        assert_eq!(status, RepoStatus::PrsActive);
    }

    #[test]
    fn should_return_updates_available_when_stale() {
        let edge = make_edge(true);
        let status = compute_repo_status(&CiStatus::Passing, &[], &[&edge]);
        assert_eq!(status, RepoStatus::UpdatesAvailable);
    }
}
