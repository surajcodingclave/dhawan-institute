'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { schools as seed, type SchoolCampus } from '@/data/schools';
import { nextPrefixedId } from '@/lib/ids';

interface SchoolsState {
  schools: SchoolCampus[];
  addSchool: (input: Omit<SchoolCampus, 'id'> & { id?: string }) => SchoolCampus;
  updateSchool: (id: string, patch: Partial<SchoolCampus>) => void;
  removeSchool: (id: string) => void;
}

export const useSchoolsStore = create<SchoolsState>()(
  persist(
    (set, get) => ({
      schools: seed,
      addSchool: (input) => {
        const school: SchoolCampus = {
          ...input,
          id: input.id ?? nextPrefixedId('SCH', get().schools.map((s) => s.id)),
        };
        set({ schools: [...get().schools, school] });
        return school;
      },
      updateSchool: (id, patch) =>
        set({ schools: get().schools.map((s) => (s.id === id ? { ...s, ...patch } : s)) }),
      removeSchool: (id) => set({ schools: get().schools.filter((s) => s.id !== id) }),
    }),
    {
      name: 'educlave-schools',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const saved = persisted as Partial<SchoolsState> | undefined;
        return {
          ...current,
          ...saved,
          // This client uses a single coaching centre; discard old multi-branch seed data.
          schools: saved?.schools?.slice(0, 1) ?? current.schools,
        };
      },
    }
  )
);
