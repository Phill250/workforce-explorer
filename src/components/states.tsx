import type { ReactNode } from "react";

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="state" role="status" aria-live="polite" aria-busy="true">
      <p className="state-title">{label}</p>
      <div className="skeleton-stack" aria-hidden="true">
        <div className="skeleton skeleton-wide" />
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton skeleton-narrow" />
      </div>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div className="state state-error" role="alert">
      <p className="state-title">Something went wrong</p>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry} disabled={retrying}>
        {retrying ? "Retrying..." : "Try again"}
      </button>
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="state" role="status">
      <p className="state-title">{title}</p>
      {children !== undefined && <div className="state-body">{children}</div>}
      {action}
    </div>
  );
}
