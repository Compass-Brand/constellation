import { useState } from "react";
import type { OrgInfo } from "@/lib/types";

interface OrgStepProps {
  readonly orgs: OrgInfo[];
  readonly isLoading: boolean;
  readonly selectedOrg: string | null;
  readonly onSelect: (name: string) => void;
}

export function OrgStep({ orgs, isLoading, selectedOrg, onSelect }: OrgStepProps) {
  const [manualOrg, setManualOrg] = useState("");

  const handleManualSubmit = () => {
    const trimmed = manualOrg.trim();
    if (trimmed) {
      onSelect(trimmed);
    }
  };

  return (
    <div className="flex flex-col items-center" data-testid="org-step">
      <div className="w-full max-w-md rounded-lg border border-mist-grey bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-center font-headline text-2xl font-bold text-charcoal">
          Choose your organization
        </h2>

        {isLoading && (
          <div data-testid="org-loading" className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-goldenrod border-t-transparent" />
          </div>
        )}

        {!isLoading && orgs.length > 0 && (
          <ul className="space-y-2">
            {orgs.map((org) => (
              <li key={org.name}>
                <button
                  data-testid={`org-item-${org.name}`}
                  onClick={() => onSelect(org.name)}
                  className={`flex w-full items-center gap-3 rounded-lg border-2 p-3 text-left transition-colors hover:bg-cream ${
                    selectedOrg === org.name
                      ? "border-goldenrod bg-cream"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={org.avatar_url}
                    alt={`${org.name} avatar`}
                    className="h-8 w-8 rounded-full"
                  />
                  <span className="font-medium text-charcoal">{org.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {!isLoading && (
          <div className={orgs.length > 0 ? "mt-6 border-t border-mist-grey pt-6" : ""}>
            {orgs.length === 0 && (
              <p className="mb-4 text-center text-sm text-charcoal/50">
                No organizations found. Make sure your token has the{" "}
                <code className="text-charcoal/70">read:org</code> scope, or enter the name manually.
              </p>
            )}
            <label className="mb-2 block text-sm font-medium text-charcoal/70">
              {orgs.length > 0 ? "Or enter org name manually" : "GitHub organization name"}
            </label>
            <div className="flex gap-2">
              <input
                data-testid="org-manual-input"
                type="text"
                value={manualOrg}
                onChange={(e) => setManualOrg(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
                placeholder="e.g. my-org"
                className="flex-1 rounded-lg border border-mist-grey px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-goldenrod focus:outline-none"
              />
              <button
                data-testid="org-manual-submit"
                onClick={handleManualSubmit}
                disabled={!manualOrg.trim()}
                className="rounded-lg bg-goldenrod px-4 py-2 text-sm text-white transition-colors hover:bg-goldenrod/90 disabled:opacity-50"
              >
                Use
              </button>
            </div>
            {selectedOrg && !orgs.some((o) => o.name === selectedOrg) && (
              <p className="mt-2 text-sm text-sage">
                Using: <strong>{selectedOrg}</strong>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
