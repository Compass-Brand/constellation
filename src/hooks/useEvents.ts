import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Event, EventFilter } from "@/lib/types";

const EVENTS_QUERY_KEY = "get_events";

export function useEvents(filter: EventFilter) {
  const queryClient = useQueryClient();

  const query = useQuery<Event[], Error>({
    queryKey: [EVENTS_QUERY_KEY, filter],
    queryFn: () => invoke<Event[]>("get_events", filter as unknown as Record<string, unknown>),
  });

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    listen("constellation://events-updated", () => {
      queryClient.invalidateQueries({ queryKey: [EVENTS_QUERY_KEY] });
    }).then((unlistenFn) => {
      unlisten = unlistenFn;
    });

    return () => {
      unlisten?.();
    };
  }, [queryClient]);

  return query;
}
