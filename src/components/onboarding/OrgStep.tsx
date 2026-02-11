import type { OrgInfo } from "@/lib/types";

interface OrgStepProps {
  readonly orgs: OrgInfo[];
  readonly isLoading: boolean;
  readonly selectedOrg: string | null;
  readonly onSelect: (name: string) => void;
}

export function OrgStep({ orgs, isLoading, selectedOrg, onSelect }: OrgStepProps) {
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

        {!isLoading && orgs.length === 0 && (
          <p className="py-8 text-center text-sm text-charcoal/50">
            No organizations found. Make sure your token has the{" "}
            <code className="text-charcoal/70">read:org</code> scope.
          </p>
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
      </div>
    </div>
  );
}
