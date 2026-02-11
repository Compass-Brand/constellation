import { TokenInput } from "./TokenInput";

interface AuthScreenProps {
  readonly onSubmit: (token: string) => void;
  readonly isLoading: boolean;
  readonly error: Error | null;
}

export function AuthScreen({ onSubmit, isLoading, error }: AuthScreenProps) {
  return (
    <div
      data-testid="auth-screen"
      className="flex h-full items-center justify-center bg-cream"
    >
      <div className="mx-4 w-full max-w-md rounded-lg border border-mist-grey bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h2 className="font-headline text-2xl font-bold text-charcoal">
            Welcome to Constellation
          </h2>
          <p className="mt-2 text-sm text-charcoal/60">
            Connect your GitHub account to manage your polyrepo workspace.
          </p>
        </div>
        <TokenInput onSubmit={onSubmit} isLoading={isLoading} error={error} />
        <p className="mt-4 text-center text-xs text-charcoal/40">
          Token requires <code className="text-charcoal/60">repo</code> scope.
          Stored securely in your OS keychain.
        </p>
      </div>
    </div>
  );
}
