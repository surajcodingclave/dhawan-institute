'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { families as seed, siblingDiscountPolicy, type Family, type SiblingDiscountTier } from '@/data/families';
import { nextPrefixedId } from '@/lib/ids';

interface FamiliesState {
  families: Family[];
  policy: SiblingDiscountTier[];
  addFamily: (family: Omit<Family, 'id' | 'familyCode'> & { id?: string; familyCode?: string }) => Family;
  updateFamily: (id: string, patch: Partial<Family>) => void;
  removeFamily: (id: string) => void;
  updatePolicy: (policy: SiblingDiscountTier[]) => void;
  updateTier: (siblingOrder: number, patch: Partial<SiblingDiscountTier>) => void;
}

export const useFamiliesStore = create<FamiliesState>()(
  persist(
    (set, get) => ({
      families: seed,
      policy: siblingDiscountPolicy,
      addFamily: (input) => {
        const id = input.id ?? nextPrefixedId('FAM', get().families.map((f) => f.id));
        const year = new Date().getFullYear();
        const family: Family = {
          ...input,
          id,
          familyCode: input.familyCode ?? `FAM-${year}-${id.replace('FAM', '')}`,
        };
        set({ families: [...get().families, family] });
        return family;
      },
      updateFamily: (id, patch) =>
        set({ families: get().families.map((f) => (f.id === id ? { ...f, ...patch } : f)) }),
      removeFamily: (id) => set({ families: get().families.filter((f) => f.id !== id) }),
      updatePolicy: (policy) => set({ policy }),
      updateTier: (siblingOrder, patch) =>
        set({
          policy: get().policy.map((t) => (t.siblingOrder === siblingOrder ? { ...t, ...patch } : t)),
        }),
    }),
    { name: 'educlave-families', storage: createJSONStorage(() => localStorage) }
  )
);
