import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Graph } from "@/lib/types";

const GRAPH_QUERY_KEY = ["get_graph"] as const;

export function useGraphData() {
  const queryClient = useQueryClient();

  const query = useQuery<Graph, Error>({
    queryKey: GRAPH_QUERY_KEY,
    queryFn: () => invoke<Graph>("get_graph"),
  });

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    listen("constellation://graph-updated", () => {
      queryClient.invalidateQueries({ queryKey: GRAPH_QUERY_KEY });
    }).then((unlistenFn) => {
      unlisten = unlistenFn;
    });

    return () => {
      unlisten?.();
    };
  }, [queryClient]);

  return query;
}
