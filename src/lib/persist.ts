import { persist, createJSONStorage, type PersistOptions } from 'zustand/middleware';

export function persistOptions<T>(name: string): PersistOptions<T, T> {
  return {
    name,
    storage: createJSONStorage(() => localStorage),
  };
}

export { persist };
