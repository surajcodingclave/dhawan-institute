'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { announcements as seed, type Announcement } from '@/data/announcements';
import { nextPrefixedId, todayISO } from '@/lib/ids';

interface AnnouncementsState {
  announcements: Announcement[];
  addAnnouncement: (input: Omit<Announcement, 'id' | 'date'> & { date?: string }) => Announcement;
  updateAnnouncement: (id: string, patch: Partial<Announcement>) => void;
  removeAnnouncement: (id: string) => void;
}

export const useAnnouncementsStore = create<AnnouncementsState>()(
  persist(
    (set, get) => ({
      announcements: seed,
      addAnnouncement: (input) => {
        const item: Announcement = {
          ...input,
          id: nextPrefixedId('ANN', get().announcements.map((a) => a.id)),
          date: input.date ?? todayISO(),
        };
        set({ announcements: [item, ...get().announcements] });
        return item;
      },
      updateAnnouncement: (id, patch) =>
        set({ announcements: get().announcements.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
      removeAnnouncement: (id) => set({ announcements: get().announcements.filter((a) => a.id !== id) }),
    }),
    { name: 'educlave-announcements', storage: createJSONStorage(() => localStorage) }
  )
);
