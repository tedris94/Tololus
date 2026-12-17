import { ReactNode } from 'react';

export function AdminCard({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {actions}
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-4 md:p-5">{children}</div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
    </label>
  );
}

export const inputClass = 'w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-brand';
export const btnPrimary =
  'rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60';
export const btnGhost = 'rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium hover:bg-zinc-50';
