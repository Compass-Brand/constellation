import { useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout";
import { AuthScreen } from "@/components/auth";
import { useAuth } from "@/hooks/useAuth";
import type { Graph } from "@/lib/types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppContent() {
  const { isAuthenticated, username, login, isLoggingIn, loginError, isLoading } = useAuth();
  const qc = useQueryClient();

  const handleRefresh = useCallback(() => {
    invoke<Graph>("refresh_graph").then((graph) => {
      qc.setQueryData(["get_graph"], graph);
    });
  }, [qc]);

  if (isLoading) {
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

  return (
    <AppShell
      authenticated={true}
      username={username}
      onRefresh={handleRefresh}
    >
      <div className="flex h-full items-center justify-center">
        <p className="text-charcoal/50">Dashboard coming soon...</p>
      </div>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
