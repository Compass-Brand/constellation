import { invoke } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";

export function useWorkspaceStatus() {
  const query = useQuery<string | null, Error>({
    queryKey: ["get_workspace_path"],
    queryFn: () => invoke<string | null>("get_workspace_path"),
  });

  return {
    hasWorkspace: query.data !== null && query.data !== undefined,
    workspacePath: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
