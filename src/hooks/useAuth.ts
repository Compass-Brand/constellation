import { invoke } from "@tauri-apps/api/core";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { AuthStatus } from "@/lib/types";

const AUTH_QUERY_KEY = ["auth_status"] as const;

export function useAuth() {
  const queryClient = useQueryClient();

  const statusQuery = useQuery<AuthStatus, Error>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: () => invoke<AuthStatus>("get_auth_status"),
    retry: false,
  });

  const loginMutation = useMutation<AuthStatus, Error, string>({
    mutationFn: (token: string) => invoke<AuthStatus>("github_auth", { token }),
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data);
    },
  });

  return {
    status: statusQuery.data ?? null,
    isLoading: statusQuery.isLoading,
    isAuthenticated: statusQuery.data?.authenticated ?? false,
    username: statusQuery.data?.username ?? null,
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
  };
}
