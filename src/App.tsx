import { useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout";
import { AuthScreen } from "@/components/auth";
import { DependencyGraph } from "@/components/graph";
import { ActivityFeed } from "@/components/feed";
import { RepoDetailPanel } from "@/components/detail";
import { CascadePreviewDialog } from "@/components/cascade";
import { DriftOverview, BatchPreviewDialog } from "@/components/batch";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspaceStatus } from "@/hooks/useWorkspaceStatus";
import { OnboardingWizard } from "@/components/onboarding";
import { useGraphData } from "@/components/graph/useGraphData";
import { useEvents } from "@/hooks/useEvents";
import { useRepoDetail } from "@/hooks/useRepoDetail";
import { useCascade } from "@/hooks/useCascade";
import { useBatch } from "@/hooks/useBatch";
import type { Graph } from "@/lib/types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Dashboard({ username }: { username: string | null }) {
  const qc = useQueryClient();
  const { data: graph } = useGraphData();
  const { data: events } = useEvents({ limit: 50 });

  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [showDrift, setShowDrift] = useState(false);

  const { data: repoDetail, isLoading: isDetailLoading } = useRepoDetail(selectedRepo);

  const cascade = useCascade();
  const batch = useBatch();

  const handleNodeClick = useCallback((repoName: string) => {
    setSelectedRepo(repoName);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedRepo(null);
  }, []);

  const handleStartCascade = useCallback(
    (repoName: string) => {
      cascade.preview(repoName);
    },
    [cascade],
  );

  const handleExecuteCascade = useCallback(
    (cascadeId: string) => {
      cascade.execute(cascadeId);
    },
    [cascade],
  );

  const handleCloseCascade = useCallback(() => {
    cascade.reset();
  }, [cascade]);

  const handlePromoteSelected = useCallback(
    (repoNames: string[]) => {
      batch.previewBatch(repoNames);
    },
    [batch],
  );

  const handleExecuteBatch = useCallback(
    (batchId: string) => {
      batch.executeBatch(batchId);
    },
    [batch],
  );

  const handleCloseBatch = useCallback(() => {
    batch.reset();
    setShowDrift(false);
  }, [batch]);

  const handleEventClick = useCallback((repoName: string) => {
    setSelectedRepo(repoName);
  }, []);

  const handleIncludeInBatch = useCallback(() => {
    setShowDrift(true);
  }, []);

  const handleRefresh = useCallback(() => {
    invoke<Graph>("refresh_graph").then((g) => {
      qc.setQueryData(["get_graph"], g);
    });
  }, [qc]);

  const showCascadeDialog = cascade.previewData !== null || cascade.result !== null;
  const showBatchDialog = batch.batchPreview !== null || batch.batchResult !== null;

  return (
    <>
      <AppShell
        authenticated={true}
        username={username}
        onRefresh={handleRefresh}
        sidebarContent={
          <ActivityFeed events={events ?? []} onEventClick={handleEventClick} />
        }
      >
        <div className="relative h-full w-full">
          <DependencyGraph
            graph={graph ?? null}
            onNodeClick={handleNodeClick}
          />

          <RepoDetailPanel
            detail={repoDetail ?? null}
            isLoading={isDetailLoading}
            onClose={handleCloseDetail}
            onStartCascade={handleStartCascade}
            onIncludeInBatch={handleIncludeInBatch}
          />

          {showDrift && !showBatchDialog && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-charcoal/40">
              <div className="max-h-[80%] w-[700px] overflow-auto rounded-lg bg-cream p-6 shadow-xl">
                <DriftOverview
                  driftItems={batch.drift}
                  onPromoteSelected={handlePromoteSelected}
                />
                <button
                  onClick={handleCloseBatch}
                  className="mt-4 rounded-full bg-charcoal/10 px-4 py-2 text-sm text-charcoal hover:bg-charcoal/20"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </AppShell>

      {showCascadeDialog && (
        <CascadePreviewDialog
          preview={cascade.previewData}
          result={cascade.result}
          isExecuting={cascade.isExecuting}
          onExecute={handleExecuteCascade}
          onClose={handleCloseCascade}
        />
      )}

      {showBatchDialog && (
        <BatchPreviewDialog
          preview={batch.batchPreview}
          result={batch.batchResult}
          isExecuting={batch.isExecuting}
          onExecute={handleExecuteBatch}
          onClose={handleCloseBatch}
        />
      )}
    </>
  );
}

function AppContent() {
  const { isAuthenticated, username, login, isLoggingIn, loginError, isLoading } = useAuth();
  const workspace = useWorkspaceStatus();

  if (isLoading || workspace.isLoading) {
    return (
      <AppShell authenticated={false} username={null} onRefresh={() => {}}>
        <div className="flex h-full items-center justify-center">
          <p className="text-charcoal/50">Loading...</p>
        </div>
      </AppShell>
    );
  }

  if (!isAuthenticated) {
    return (
      <AppShell authenticated={false} username={null} onRefresh={() => {}}>
        <AuthScreen
          onSubmit={(token) => login(token)}
          isLoading={isLoggingIn}
          error={loginError}
        />
      </AppShell>
    );
  }

  if (!workspace.hasWorkspace) {
    return <OnboardingWizard onComplete={() => workspace.refetch()} />;
  }

  return <Dashboard username={username} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
