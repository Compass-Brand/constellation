import { useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TokenInputProps {
  readonly onSubmit: (token: string) => void;
  readonly isLoading: boolean;
  readonly error: Error | null;
}

export function TokenInput({ onSubmit, isLoading, error }: TokenInputProps) {
  const [token, setToken] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = token.trim();
    if (trimmed.length > 0) {
      onSubmit(trimmed);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="github-token"
          className="text-sm font-medium text-charcoal/70"
        >
          GitHub Personal Access Token
        </label>
        <input
          id="github-token"
          data-testid="token-input"
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="ghp_xxxxxxxxxxxx"
          disabled={isLoading}
          className={cn(
            "rounded-md border border-mist-grey px-3 py-2 text-sm text-charcoal",
            "placeholder:text-charcoal/40",
            "focus:border-goldenrod focus:outline-none focus:ring-1 focus:ring-goldenrod",
            "disabled:opacity-50",
          )}
        />
      </div>

      {error && (
        <p
          data-testid="auth-error"
          className="text-sm text-burnt-clay"
        >
          {error.message}
        </p>
      )}

      <button
        type="submit"
        data-testid="submit-token"
        disabled={isLoading || token.trim().length === 0}
        className={cn(
          "flex items-center justify-center gap-2 rounded-md bg-goldenrod px-4 py-2",
          "text-sm font-medium text-charcoal transition-colors",
          "hover:bg-goldenrod/90",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        {isLoading && <Loader2 size={16} className="animate-spin" />}
        {isLoading ? "Authenticating..." : "Connect"}
      </button>
    </form>
  );
}
