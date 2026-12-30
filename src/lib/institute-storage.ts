import { createJSONStorage as jsonStorage, type StateStorage } from 'zustand/middleware';
import { toast } from 'sonner';
import { moduleFields } from '@/lib/module-contracts';

const revisions = new Map<string, number>();
const pendingWrites = new Map<string, Promise<void>>();
const lastBodies = new Map<string, string>();

function persistModule(name: string) {
  const key = name.replace(/^educlave-/, '');
  if (key === 'settings' || key in moduleFields) return key;
  return null;
}

function allowedKeys(key: string) {
  return key === 'settings' ? null : moduleFields[key];
}

function pickState(key: string, state: Record<string, unknown>) {
  const keys = allowedKeys(key);
  if (!keys) {
    return Object.fromEntries(Object.entries(state).filter(([, value]) => value !== undefined && typeof value !== 'function'));
  }
  return Object.fromEntries(keys.filter((field) => field in state).map((field) => [field, state[field]]));
}

function silentFailure(status: number, message: string) {
  if (status === 401 || status === 403 || status === 404) return true;
  return /unexpected module|unknown module|write access denied|submit one /i.test(message);
}

export function createJSONStorage<T>(getStorage?: () => StateStorage) {
  void getStorage;
  return jsonStorage<T>(() => ({
    getItem: async (name: string) => {
      const key = persistModule(name);
      if (!key) return null;
      try {
        const response = await fetch(`/api/state/${encodeURIComponent(key)}`, { credentials: 'include', cache: 'no-store' });
        if (!response.ok) return null;
        const payload = await response.json() as { state?: unknown; revision?: number };
        revisions.set(key, Number(payload.revision || 0));
        const body = JSON.stringify({ state: payload.state || {}, version: 0 });
        lastBodies.set(key, JSON.stringify(pickState(key, (payload.state || {}) as Record<string, unknown>)));
        return body;
      } catch { return null; }
    },
    setItem: (name: string, value: string) => {
      const key = persistModule(name);
      if (!key) return;
      const parsed = JSON.parse(value) as { state?: Record<string, unknown> };
      const state = pickState(key, parsed.state || {});
      const encoded = JSON.stringify(state);
      if (encoded === lastBodies.get(key)) return;
      const previous = pendingWrites.get(key) || Promise.resolve();
      const write = previous.then(async () => {
        const response = await fetch(`/api/state/${encodeURIComponent(key)}`, {
          method: 'PUT', credentials: 'include', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ state, revision: revisions.get(key) || 0 }),
        });
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { error?: string } | null;
          const message = payload?.error || `Could not save ${key}`;
          if (silentFailure(response.status, message)) return;
          throw new Error(message);
        }
        const payload = await response.json() as { revision?: number };
        revisions.set(key, Number(payload.revision || 0));
        lastBodies.set(key, encoded);
      });
      const handled = write.catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : 'Could not save changes. Refresh before editing again.');
      });
      pendingWrites.set(key, handled);
      void handled.then(() => {
        if (pendingWrites.get(key) === handled) pendingWrites.delete(key);
      });
      return handled;
    },
    removeItem: async () => undefined,
  }));
}
