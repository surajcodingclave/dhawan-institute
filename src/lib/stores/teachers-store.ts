'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { teachers as seed, type Teacher } from '@/data/teachers';
import { nextPrefixedId } from '@/lib/ids';

interface TeachersState {
  teachers: Teacher[];
  setTeachers: (teachers: Teacher[]) => void;
  addTeacher: (teacher: Omit<Teacher, 'id' | 'employeeId'> & { id?: string; employeeId?: string }) => Teacher;
  updateTeacher: (id: string, patch: Partial<Teacher>) => void;
  removeTeacher: (id: string) => void;
}

export const useTeachersStore = create<TeachersState>()(
  persist(
    (set, get) => ({
      teachers: seed,
      setTeachers: (teachers) => set({ teachers }),
      addTeacher: (input) => {
        const id = input.id ?? nextPrefixedId('TCH', get().teachers.map((t) => t.id));
        const teacher: Teacher = {
          ...input,
          id,
          employeeId: input.employeeId ?? `EMP-${new Date().getFullYear()}-${id.replace('TCH', '')}`,
        };
        set({ teachers: [...get().teachers, teacher] });
        return teacher;
      },
      updateTeacher: (id, patch) =>
        set({ teachers: get().teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
      removeTeacher: (id) => set({ teachers: get().teachers.filter((t) => t.id !== id) }),
    }),
    { name: 'educlave-teachers', storage: createJSONStorage(() => localStorage) }
  )
);
