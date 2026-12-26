'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { defaultWebsiteContent, type WebsiteContent, type WebsiteNews, type WebsiteGalleryItem } from '@/data/website';
import { nextPrefixedId } from '@/lib/ids';

interface WebsiteState {
  content: WebsiteContent;
  updateContent: (patch: Partial<WebsiteContent>) => void;
  setContent: (content: WebsiteContent) => void;
  addNews: (item: Omit<WebsiteNews, 'id'>) => void;
  updateNews: (id: string, patch: Partial<WebsiteNews>) => void;
  removeNews: (id: string) => void;
  addGalleryItem: (item: Omit<WebsiteGalleryItem, 'id'>) => void;
  removeGalleryItem: (id: string) => void;
  reset: () => void;
}

export const useWebsiteStore = create<WebsiteState>()(
  persist(
    (set, get) => ({
      content: defaultWebsiteContent,
      updateContent: (patch) => set({ content: { ...get().content, ...patch } }),
      setContent: (content) => set({ content }),
      addNews: (item) =>
        set({
          content: {
            ...get().content,
            news: [{ ...item, id: nextPrefixedId('NWS', get().content.news.map((n) => n.id)) }, ...get().content.news],
          },
        }),
      updateNews: (id, patch) =>
        set({
          content: {
            ...get().content,
            news: get().content.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
          },
        }),
      removeNews: (id) =>
        set({
          content: { ...get().content, news: get().content.news.filter((n) => n.id !== id) },
        }),
      addGalleryItem: (item) =>
        set({
          content: {
            ...get().content,
            gallery: [
              ...get().content.gallery,
              { ...item, id: nextPrefixedId('GAL', get().content.gallery.map((g) => g.id)) },
            ],
          },
        }),
      removeGalleryItem: (id) =>
        set({
          content: { ...get().content, gallery: get().content.gallery.filter((g) => g.id !== id) },
        }),
      reset: () => set({ content: defaultWebsiteContent }),
    }),
    {
      name: 'educlave-website',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
