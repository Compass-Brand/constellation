import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppShell } from "@/components/layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppContent() {
  return (
    <AppShell
      authenticated={false}
      username={null}
      onRefresh={() => {}}
    >
      <div className="flex h-full items-center justify-center">
        <p className="text-charcoal/50">Loading...</p>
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
