import { type ReactNode } from "react";

interface MainAreaProps {
  readonly children?: ReactNode;
}

export function MainArea({ children }: MainAreaProps) {
  return (
    <main
      data-testid="main-area"
      className="relative flex-1 overflow-hidden bg-cream"
    >
      {children}
    </main>
  );
}
