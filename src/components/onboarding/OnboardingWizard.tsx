import { useCallback, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useOrgList } from "@/hooks/useOrgList";
import { useLocalScan } from "@/hooks/useLocalScan";
import { useOnboarding } from "@/hooks/useOnboarding";
import type { RepoNode, ConstellationConfig, Graph } from "@/lib/types";
import { StepIndicator } from "./StepIndicator";
import { OrgStep } from "./OrgStep";
import { LocalDirectoryStep } from "./LocalDirectoryStep";
import { RepoSelectionStep } from "./RepoSelectionStep";
import { DependencyEditorStep } from "./DependencyEditorStep";
import { ConfirmStep } from "./ConfirmStep";
import { AmbientBackground } from "./AmbientBackground";
import compassLogo from "@/assets/compass-logo.svg";

interface OnboardingWizardProps {
  readonly onComplete: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { state, dispatch, hasCycles } = useOnboarding();
  const orgListQuery = useOrgList();
  const localScan = useLocalScan();
  const [isCreating, setIsCreating] = useState(false);
  const [defaultBranch, setDefaultBranch] = useState("main");

  const handleOrgSelect = useCallback(
    async (orgName: string) => {
      dispatch({ type: "SET_ORG", payload: orgName });
      dispatch({ type: "SET_WORKSPACE_NAME", payload: orgName });
      try {
        const repos = await invoke<RepoNode[]>("list_org_repos_standalone", {
          orgName,
        });
        dispatch({ type: "SET_ORG_REPOS", payload: repos });
      } catch {
        dispatch({ type: "SET_ORG_REPOS", payload: [] });
      }
    },
    [dispatch],
  );

  const handleLocalSelect = useCallback(
    (path: string) => {
      dispatch({ type: "SET_LOCAL_PATH", payload: path });
      localScan.mutate(path, {
        onSuccess: (result) => {
          dispatch({ type: "SET_LOCAL_SCAN", payload: result });
          for (const [repo, deps] of Object.entries(result.dependencies)) {
            for (const dep of deps) {
              dispatch({ type: "ADD_DEPENDENCY", payload: { repo, dependsOn: dep } });
            }
          }
        },
      });
    },
    [dispatch, localScan],
  );

  const handleLocalSkip = useCallback(() => {
    dispatch({ type: "NEXT_STEP" });
  }, [dispatch]);

  const handleCreate = useCallback(async () => {
    setIsCreating(true);
    try {
      const repos: ConstellationConfig["repos"] = {};
      for (const name of state.selectedRepos) {
        const orgRepo = state.orgRepos.find((r) => r.name === name);
        repos[name] = {
          depends_on: state.dependencies[name] ?? [],
          default_branch: orgRepo?.default_branch ?? defaultBranch,
        };
      }

      const config: ConstellationConfig = {
        workspace: {
          name: state.workspaceName,
          github_org: state.org ?? "",
          default_branch: defaultBranch,
        },
        discovery: {
          scan_gitmodules: true,
          scan_org_repos: true,
          exclude: [],
        },
        repos,
        cascade: {
          branch_prefix: "cascade/",
          pr_label: "constellation-cascade",
          auto_delete_branch: true,
        },
        notifications: {
          on_drift: true,
          drift_threshold_hours: 24,
        },
      };

      const workspacePath = state.localPath ?? ".";
      await invoke("save_config", { workspacePath, config });
      await invoke("save_workspace_path", { path: workspacePath });
      await invoke<Graph>("discover_repos", { workspacePath });
      onComplete();
    } catch (err) {
      console.error("Failed to create workspace:", err);
    } finally {
      setIsCreating(false);
    }
  }, [state, defaultBranch, onComplete]);

  const depCount = Object.values(state.dependencies).reduce(
    (sum, deps) => sum + deps.length,
    0,
  );

  const canAdvance = (): boolean => {
    switch (state.step) {
      case 1:
        return state.org !== null;
      case 2:
        return true;
      case 3:
        return state.selectedRepos.length > 0;
      case 4:
        return !hasCycles;
      default:
        return true;
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-cream" data-testid="onboarding-wizard">
      <AmbientBackground />
      <img src={compassLogo} alt="Compass Brand" className="relative z-10 mx-auto mb-4 mt-6 h-14 w-14" />
      <div className="relative z-10">
        <StepIndicator currentStep={state.step} totalSteps={5} />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-6">
        {state.step <= 3 && (
          <div className="flex flex-1 flex-col items-center justify-center">
            {state.step === 1 && (
              <OrgStep
                orgs={orgListQuery.data ?? []}
                isLoading={orgListQuery.isLoading}
                selectedOrg={state.org}
                onSelect={handleOrgSelect}
              />
            )}

            {state.step === 2 && (
              <LocalDirectoryStep
                localPath={state.localPath}
                onSelect={handleLocalSelect}
                onSkip={handleLocalSkip}
                isScanning={localScan.isPending}
              />
            )}

            {state.step === 3 && (
              <RepoSelectionStep
                orgRepos={state.orgRepos}
                localRepos={state.localRepos}
                selectedRepos={state.selectedRepos}
                onToggle={(name) => dispatch({ type: "TOGGLE_REPO", payload: name })}
                onSelectAll={() => dispatch({ type: "SELECT_ALL_REPOS" })}
                onDeselectAll={() => dispatch({ type: "DESELECT_ALL_REPOS" })}
              />
            )}
          </div>
        )}

        {state.step === 4 && (
          <DependencyEditorStep
            repos={state.selectedRepos}
            dependencies={state.dependencies}
            autoDetected={state.localDeps}
            hasCycles={hasCycles}
            onAdd={(repo, dependsOn) =>
              dispatch({ type: "ADD_DEPENDENCY", payload: { repo, dependsOn } })
            }
            onRemove={(repo, dependsOn) =>
              dispatch({ type: "REMOVE_DEPENDENCY", payload: { repo, dependsOn } })
            }
          />
        )}

        {state.step === 5 && (
          <ConfirmStep
            workspaceName={state.workspaceName}
            org={state.org}
            repoCount={state.selectedRepos.length}
            depCount={depCount}
            localPath={state.localPath}
            defaultBranch={defaultBranch}
            repos={state.selectedRepos}
            dependencies={state.dependencies}
            onNameChange={(name) =>
              dispatch({ type: "SET_WORKSPACE_NAME", payload: name })
            }
            onBranchChange={setDefaultBranch}
            onCreate={handleCreate}
            isCreating={isCreating}
          />
        )}
      </div>

      {state.step < 5 && (
        <div className="relative z-10 flex justify-between border-t border-mist-grey bg-white px-8 py-4">
          {state.step > 1 ? (
            <button
              data-testid="wizard-back-button"
              onClick={() => dispatch({ type: "PREV_STEP" })}
              className="rounded-full bg-charcoal/10 px-6 py-2 text-sm text-charcoal transition-colors hover:bg-charcoal/20"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          <button
            data-testid="wizard-next-button"
            onClick={() => dispatch({ type: "NEXT_STEP" })}
            disabled={!canAdvance()}
            className="rounded-full bg-goldenrod px-6 py-2 text-white transition-colors hover:bg-goldenrod/90 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
