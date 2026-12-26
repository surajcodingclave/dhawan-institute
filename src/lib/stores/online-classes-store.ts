'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { nextPrefixedId } from '@/lib/ids';

export interface OnlineClass { id: string; title: string; classNumber: number; batchName: string; subject: string; startAt: string; duration: number; meetUrl: string; createdAt: string; }
interface OnlineClassState { classes: OnlineClass[]; addClass: (input: Omit<OnlineClass, 'id' | 'createdAt'>) => OnlineClass; }
export const useOnlineClassesStore = create<OnlineClassState>()(persist((set, get) => ({
  classes: [],
  addClass: (input) => { const item = { ...input, id: nextPrefixedId('CLS-', get().classes.map((c) => c.id)), createdAt: new Date().toISOString() }; set({ classes: [item, ...get().classes] }); return item; },
}), { name: 'educlave-online-classes', storage: createJSONStorage(() => localStorage) }));
