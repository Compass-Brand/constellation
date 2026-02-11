import { type ReactNode } from "react";
import { RefreshCw, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sidebar } from "./Sidebar";
import { MainArea } from "./MainArea";

interface AppShellProps {
  readonly authenticated: boolean;
  readonly username: string | null;
  readonly onRefresh: () => void;
  readonly refreshing?: boolean;
  readonly sidebarContent?: ReactNode;
  readonly children?: ReactNode;
}

export function AppShell({
  authenticated,
  username,
  onRefresh,
  refreshing = false,
  sidebarContent,
  children,
}: AppShellProps) {
  return (
    <div className="flex h-screen w-screen flex-col">
      <header
        data-testid="header"
        className="flex h-12 items-center justify-between border-b border-mist-grey bg-charcoal px-4"
      >
        <h1 className="font-headline text-lg font-bold text-cream">
          Constellation
        </h1>
        <div className="flex items-center gap-3">
          {authenticated && (
            <>
              <button
                data-testid="refresh-button"
                onClick={onRefresh}
                disabled={refreshing}
                className={cn(
                  "rounded p-1.5 text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream",
                  refreshing && "animate-spin",
                )}
                aria-label="Refresh graph"
              >
                <RefreshCw size={16} />
              </button>
              <div
                data-testid="auth-indicator"
                className="flex items-center gap-1.5 text-sm text-cream/70"
              >
                <User size={14} />
                <span>{username ?? "Connected"}</span>
              </div>
            </>
          )}
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        {authenticated && <Sidebar>{sidebarContent}</Sidebar>}
        <MainArea>{children}</MainArea>
      </div>
    </div>
  );
}
