import { invoke } from "@tauri-apps/api/core";
import { useQuery, useMutation, type UseQueryOptions } from "@tanstack/react-query";

export function useTauriCommand<TData>(
  command: string,
  args?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<TData, Error>, "queryKey" | "queryFn">,
) {
  return useQuery<TData, Error>({
    queryKey: [command, args],
    queryFn: () => invoke<TData>(command, args),
    ...options,
  });
}

export function useTauriMutation<TData, TArgs = Record<string, unknown>>(
  command: string,
) {
  return useMutation<TData, Error, TArgs>({
    mutationFn: (args) => invoke<TData>(command, args as Record<string, unknown>),
  });
}
