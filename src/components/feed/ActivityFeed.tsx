import { useState, useMemo, useCallback } from "react";
import { EventItem } from "./EventItem";
import { EventFilterBar } from "./EventFilter";
import type { Event, EventType } from "@/lib/types";

interface ActivityFeedProps {
  readonly events: Event[];
  readonly onEventClick?: (repoName: string) => void;
}

export function ActivityFeed({ events, onEventClick }: ActivityFeedProps) {
  const [selectedRepos, setSelectedRepos] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>([]);

  const repoNames = useMemo(() => {
    const unique = new Set(events.map((e) => e.repo_name));
    return Array.from(unique).sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const repoMatch =
        selectedRepos.length === 0 || selectedRepos.includes(event.repo_name);
      const typeMatch =
        selectedTypes.length === 0 || selectedTypes.includes(event.event_type);
      return repoMatch && typeMatch;
    });
  }, [events, selectedRepos, selectedTypes]);

  const handleRepoToggle = useCallback((repo: string) => {
    setSelectedRepos((prev) =>
      prev.includes(repo) ? prev.filter((r) => r !== repo) : [...prev, repo],
    );
  }, []);

  const handleTypeToggle = useCallback((type: EventType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }, []);

  return (
    <div data-testid="activity-feed" className="flex h-full flex-col">
      <EventFilterBar
        repoNames={repoNames}
        selectedRepos={selectedRepos}
        selectedTypes={selectedTypes}
        onRepoToggle={handleRepoToggle}
        onTypeToggle={handleTypeToggle}
      />
      <div className="flex-1 overflow-y-auto">
        {filteredEvents.length === 0 ? (
          <p className="p-3 text-center text-xs text-cream/40">
            No events to display
          </p>
        ) : (
          filteredEvents.map((event) => (
            <EventItem
              key={event.id}
              event={event}
              onClick={onEventClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
