import { createJSONStorage as jsonStorage, type StateStorage } from 'zustand/middleware';

const revisions = new Map<string, number>();

export function createJSONStorage<T>(_getStorage: () => StateStorage) {
  return jsonStorage<T>(() => ({
    getItem: async (name: string) => {
      const module = name.replace(/^educlave-/, '');
      try {
        const response = await fetch(`/api/state/${encodeURIComponent(module)}`, { credentials: 'include', cache: 'no-store' });
        if (!response.ok) return null;
        const payload = await response.json() as { state?: unknown; revision?: number };
        revisions.set(module, Number(payload.revision || 0));
        return JSON.stringify({ state: payload.state || {}, version: 0 });
      } catch { return null; }
    },
    setItem: async (name: string, value: string) => {
      const module = name.replace(/^educlave-/, '');
      const parsed = JSON.parse(value) as { state?: Record<string, unknown> };
      const response = await fetch(`/api/state/${encodeURIComponent(module)}`, {
        method: 'PUT', credentials: 'include', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ state: parsed.state || {}, revision: revisions.get(module) || 0 }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(payload?.error || `Could not save ${module}`);
      }
      const payload = await response.json() as { revision?: number };
      revisions.set(module, Number(payload.revision || 0));
    },
    removeItem: async () => undefined,
  }));
}
