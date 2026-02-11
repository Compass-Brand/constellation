import { invoke } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import type { OrgInfo } from "@/lib/types";

export function useOrgList() {
  return useQuery<OrgInfo[], Error>({
    queryKey: ["list_user_orgs"],
    queryFn: () => invoke<OrgInfo[]>("list_user_orgs"),
  });
}
