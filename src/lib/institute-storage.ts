import { createJSONStorage as jsonStorage, type StateStorage } from 'zustand/middleware';
import { toast } from 'sonner';

const revisions = new Map<string, number>();
const pendingWrites = new Map<string, Promise<void>>();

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
    setItem: (name: string, value: string) => {
      const module = name.replace(/^educlave-/, '');
      const parsed = JSON.parse(value) as { state?: Record<string, unknown> };
      const previous = pendingWrites.get(module) || Promise.resolve();
      // Serialize saves so each request uses the revision returned by the last.
      const write = previous.then(async () => {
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
      });
      const handled = write.catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : 'Could not save changes. Refresh before editing again.');
      });
      pendingWrites.set(module, handled);
      void handled.then(() => {
        if (pendingWrites.get(module) === handled) pendingWrites.delete(module);
      });
      return handled;
    },
    removeItem: async () => undefined,
  }));
}
