import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { btnPrimary } from './CrudHelpers';
import { EmptyState, PageHeader, ToastBanner } from './ui';

type Role = {
  id: number;
  slug: string;
  name: string;
  capability_ids: number[];
};

type Capability = {
  id: number;
  slug: string;
  name: string;
  module: string;
};

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

export function RolesAdmin() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [caps, setCaps] = useState<Capability[]>([]);
  const [draft, setDraft] = useState<Record<number, number[]>>({});
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<{ roles: Role[]; capabilities: Capability[] }>('/api/admin/roles')
      .then((res) => {
        setRoles(res.roles || []);
        setCaps(res.capabilities || []);
        const next: Record<number, number[]> = {};
        (res.roles || []).forEach((role) => {
          next[role.id] = [...(role.capability_ids || [])];
        });
        setDraft(next);
      })
      .catch((e) => setError(errMsg(e)));
  }, []);

  const modules = useMemo(() => {
    const map = new Map<string, Capability[]>();
    caps.forEach((cap) => {
      const list = map.get(cap.module) || [];
      list.push(cap);
      map.set(cap.module, list);
    });
    return Array.from(map.entries());
  }, [caps]);

  function toggle(roleId: number, capId: number) {
    setDraft((prev) => {
      const current = prev[roleId] || [];
      const next = current.includes(capId) ? current.filter((id) => id !== capId) : [...current, capId];
      return { ...prev, [roleId]: next };
    });
  }

  async function save(role: Role) {
    setError('');
    setSaving(role.id);
    try {
      await api.put(`/api/admin/roles/${role.id}/capabilities`, { capabilityIds: draft[role.id] || [] });
      setToast(`${role.name} updated.`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(null);
    }
  }

  if (!roles.length && !error) return <p className="text-sm text-muted">Loading roles…</p>;

  return (
    <div>
      <PageHeader title="Roles" subtitle="Capabilities granted to each role. Super Administrator always has full access." />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {!roles.length ? (
        <EmptyState title="No roles" />
      ) : (
        <div className="space-y-6">
          {roles.map((role) => {
            const locked = role.slug === 'super_administrator';
            return (
              <section key={role.id} className="rounded-xl border border-line bg-white p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">{role.name}</h2>
                    <p className="text-xs text-muted">{role.slug}</p>
                  </div>
                  {!locked && (
                    <button type="button" className={btnPrimary} disabled={saving === role.id} onClick={() => save(role)}>
                      {saving === role.id ? 'Saving…' : 'Save'}
                    </button>
                  )}
                </div>
                {locked ? (
                  <p className="text-sm text-muted">This role includes every capability and cannot be edited.</p>
                ) : (
                  <div className="space-y-4">
                    {modules.map(([module, items]) => (
                      <div key={module}>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{module}</p>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {items.map((cap) => (
                            <label key={cap.id} className="flex items-start gap-2 rounded-lg border border-line px-3 py-2 text-sm">
                              <input
                                type="checkbox"
                                className="mt-1"
                                checked={(draft[role.id] || []).includes(cap.id)}
                                onChange={() => toggle(role.id, cap.id)}
                              />
                              <span>
                                <span className="font-medium">{cap.name || cap.slug}</span>
                                <span className="block text-xs text-muted">{cap.slug}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
