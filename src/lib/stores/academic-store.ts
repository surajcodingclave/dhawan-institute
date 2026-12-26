'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  academicClasses as classSeed,
  academicSubjects as subjectSeed,
  gradingScale as gradeSeed,
  type AcademicClass,
  type AcademicSubject,
  type GradeBand,
} from '@/data/academic-config';
import { nextPrefixedId } from '@/lib/ids';

interface AcademicState {
  classes: AcademicClass[];
  subjects: AcademicSubject[];
  grading: GradeBand[];
  addClass: (input: Omit<AcademicClass, 'id'> & { id?: string }) => AcademicClass;
  updateClass: (id: string, patch: Partial<AcademicClass>) => void;
  removeClass: (id: string) => void;
  addSubject: (input: Omit<AcademicSubject, 'id'> & { id?: string }) => AcademicSubject;
  updateSubject: (id: string, patch: Partial<AcademicSubject>) => void;
  removeSubject: (id: string) => void;
}

export const useAcademicStore = create<AcademicState>()(
  persist(
    (set, get) => ({
      classes: classSeed,
      subjects: subjectSeed,
      grading: gradeSeed,
      addClass: (input) => {
        const item: AcademicClass = {
          ...input,
          id: input.id ?? nextPrefixedId('CLS', get().classes.map((c) => c.id)),
        };
        set({ classes: [...get().classes, item] });
        return item;
      },
      updateClass: (id, patch) =>
        set({ classes: get().classes.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),
      removeClass: (id) => set({ classes: get().classes.filter((c) => c.id !== id) }),
      addSubject: (input) => {
        const item: AcademicSubject = {
          ...input,
          id: input.id ?? nextPrefixedId('SUB', get().subjects.map((s) => s.id)),
        };
        set({ subjects: [...get().subjects, item] });
        return item;
      },
      updateSubject: (id, patch) =>
        set({ subjects: get().subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)) }),
      removeSubject: (id) => set({ subjects: get().subjects.filter((s) => s.id !== id) }),
    }),
    { name: 'educlave-academic', storage: createJSONStorage(() => localStorage) }
  )
);
