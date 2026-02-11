import { invoke } from "@tauri-apps/api/core";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { DriftInfo, BatchPreview, BatchResult } from "@/lib/types";

export function useBatch() {
  const driftQuery = useQuery<DriftInfo[], Error>({
    queryKey: ["get_drift"],
    queryFn: () => invoke<DriftInfo[]>("get_drift"),
  });

  const previewMutation = useMutation<BatchPreview, Error, string[]>({
    mutationFn: (repoNames) =>
      invoke<BatchPreview>("preview_batch", { repo_names: repoNames }),
  });

  const executeMutation = useMutation<BatchResult, Error, string>({
    mutationFn: (batchId) =>
      invoke<BatchResult>("execute_batch", { batch_id: batchId }),
  });

  return {
    drift: driftQuery.data ?? [],
    isDriftLoading: driftQuery.isLoading,
    driftError: driftQuery.error,
    refetchDrift: driftQuery.refetch,

    previewBatch: previewMutation.mutate,
    previewBatchAsync: previewMutation.mutateAsync,
    batchPreview: previewMutation.data ?? null,
    isPreviewing: previewMutation.isPending,
    previewError: previewMutation.error,

    executeBatch: executeMutation.mutate,
    executeBatchAsync: executeMutation.mutateAsync,
    batchResult: executeMutation.data ?? null,
    isExecuting: executeMutation.isPending,
    executeError: executeMutation.error,

    reset: () => {
      previewMutation.reset();
      executeMutation.reset();
    },
  };
}
