import { invoke } from "@tauri-apps/api/core";
import { useMutation } from "@tanstack/react-query";
import type { LocalScanResult } from "@/lib/types";

export function useLocalScan() {
  return useMutation<LocalScanResult, Error, string>({
    mutationFn: (path: string) =>
      invoke<LocalScanResult>("scan_local_directory", { path }),
  });
}
