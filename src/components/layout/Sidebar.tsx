import { useState, type ReactNode } from "react";
import { Menu, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  readonly children?: ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      data-testid="sidebar"
      className={cn(
        "flex h-full flex-col bg-charcoal text-cream transition-all",
        collapsed ? "w-12" : "w-[260px]",
      )}
    >
      <div className="flex items-center justify-between border-b border-mist-grey/20 p-3">
        {!collapsed && (
          <span className="font-headline text-sm font-semibold text-goldenrod">
            Activity
          </span>
        )}
        <button
          data-testid="sidebar-toggle"
          onClick={() => setCollapsed((prev) => !prev)}
          className="rounded p-1 text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      {!collapsed && (
        <div className="flex-1 overflow-y-auto">{children}</div>
      )}
    </aside>
  );
}
