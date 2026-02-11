import { invoke } from "@tauri-apps/api/core";
import { useMutation } from "@tanstack/react-query";
import type { CascadePreview, CascadeResult } from "@/lib/types";

export function useCascade() {
  const previewMutation = useMutation<CascadePreview, Error, string>({
    mutationFn: (repoName) =>
      invoke<CascadePreview>("preview_cascade", { repo_name: repoName }),
  });

  const executeMutation = useMutation<CascadeResult, Error, string>({
    mutationFn: (cascadeId) =>
      invoke<CascadeResult>("execute_cascade", { cascade_id: cascadeId }),
  });

  return {
    preview: previewMutation.mutate,
    previewAsync: previewMutation.mutateAsync,
    previewData: previewMutation.data ?? null,
    isPreviewing: previewMutation.isPending,
    previewError: previewMutation.error,

    execute: executeMutation.mutate,
    executeAsync: executeMutation.mutateAsync,
    result: executeMutation.data ?? null,
    isExecuting: executeMutation.isPending,
    executeError: executeMutation.error,

    reset: () => {
      previewMutation.reset();
      executeMutation.reset();
    },
  };
}
