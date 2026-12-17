import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>}
    </div>
  );
}

const tone: Record<string, string> = {
  new: 'bg-brand/10 text-brand',
  submitted: 'bg-brand/10 text-brand',
  open: 'bg-brand/10 text-brand',
  pending: 'bg-amber-50 text-amber-800',
  in_progress: 'bg-amber-50 text-amber-800',
  screening: 'bg-amber-50 text-amber-800',
  interview: 'bg-amber-50 text-amber-800',
  published: 'bg-emerald-50 text-emerald-800',
  approved: 'bg-emerald-50 text-emerald-800',
  active: 'bg-emerald-50 text-emerald-800',
  hired: 'bg-emerald-50 text-emerald-800',
  completed: 'bg-emerald-50 text-emerald-800',
  resolved: 'bg-emerald-50 text-emerald-800',
  closed: 'bg-zinc-100 text-muted',
  archived: 'bg-zinc-100 text-muted',
  draft: 'bg-zinc-100 text-muted',
  rejected: 'bg-red-50 text-red-700',
  spam: 'bg-red-50 text-red-700',
  urgent: 'bg-red-50 text-red-700',
  high: 'bg-orange-50 text-orange-800',
};

export function StatusBadge({ status }: { status?: string | null }) {
  const key = (status || 'unknown').toLowerCase();
  const cls = tone[key] || 'bg-surface text-ink';
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${cls}`}>
      {key.replace(/_/g, ' ')}
    </span>
  );
}

export function ConfirmButton({
  children,
  confirmText = 'Are you sure?',
  onConfirm,
  className,
}: {
  children: ReactNode;
  confirmText?: string;
  onConfirm: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (window.confirm(confirmText)) onConfirm();
      }}
    >
      {children}
    </button>
  );
}

export function ToastBanner({
  message,
  tone: kind = 'error',
  onClose,
}: {
  message: string;
  tone?: 'error' | 'success';
  onClose?: () => void;
}) {
  if (!message) return null;
  const cls = kind === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700';
  return (
    <div className={`mb-4 flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm ${cls}`} role="status">
      <p>{message}</p>
      {onClose && (
        <button type="button" className="text-xs font-semibold underline" onClick={onClose}>
          Dismiss
        </button>
      )}
    </div>
  );
}

export function CapabilityGate({ anyOf, children }: { anyOf?: string[]; children: ReactNode }) {
  const { hasCapability } = useAuth();
  if (!anyOf?.length || anyOf.some((cap) => hasCapability(cap))) return <>{children}</>;
  return (
    <EmptyState
      title="You do not have access to this area"
      body="Ask a super administrator if you need this capability."
    />
  );
}
