import { invoke } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import type { RepoDetail } from "@/lib/types";

export function useRepoDetail(repoName: string | null) {
  return useQuery<RepoDetail, Error>({
    queryKey: ["get_repo_detail", repoName],
    queryFn: () => invoke<RepoDetail>("get_repo_detail", { repo_name: repoName! }),
    enabled: repoName !== null,
  });
}
