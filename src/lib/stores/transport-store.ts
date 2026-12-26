'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { routes as seed, type Route } from '@/data/transport';
import { nextPrefixedId } from '@/lib/ids';

interface TransportState {
  routes: Route[];
  addRoute: (route: Omit<Route, 'id'> & { id?: string }) => Route;
  updateRoute: (id: string, patch: Partial<Route>) => void;
  removeRoute: (id: string) => void;
}

export const useTransportStore = create<TransportState>()(
  persist(
    (set, get) => ({
      routes: seed,
      addRoute: (input) => {
        const route: Route = {
          ...input,
          id: input.id ?? nextPrefixedId('RT', get().routes.map((r) => r.id)),
          stops: input.stops ?? [],
        };
        set({ routes: [...get().routes, route] });
        return route;
      },
      updateRoute: (id, patch) =>
        set({ routes: get().routes.map((r) => (r.id === id ? { ...r, ...patch } : r)) }),
      removeRoute: (id) => set({ routes: get().routes.filter((r) => r.id !== id) }),
    }),
    { name: 'educlave-transport', storage: createJSONStorage(() => localStorage) }
  )
);
