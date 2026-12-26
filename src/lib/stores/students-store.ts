'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { students as seed, type Student } from '@/data/students';
import { nextPrefixedId } from '@/lib/ids';

interface StudentsState {
  students: Student[];
  setStudents: (students: Student[]) => void;
  addStudent: (student: Omit<Student, 'id'> & { id?: string }) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  removeStudent: (id: string) => void;
  getById: (id: string) => Student | undefined;
}

export const useStudentsStore = create<StudentsState>()(
  persist(
    (set, get) => ({
      students: seed,
      setStudents: (students) => set({ students }),
      addStudent: (input) => {
        const student: Student = {
          ...input,
          id: input.id ?? nextPrefixedId('STU', get().students.map((s) => s.id)),
        };
        set({ students: [...get().students, student] });
        return student;
      },
      updateStudent: (id, patch) =>
        set({ students: get().students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }),
      removeStudent: (id) => set({ students: get().students.filter((s) => s.id !== id) }),
      getById: (id) => get().students.find((s) => s.id === id),
    }),
    { name: 'educlave-students', storage: createJSONStorage(() => localStorage) }
  )
);
