'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { staffLeaves as staffSeed, studentLeaves as studentSeed, type StaffLeave, type StudentLeave } from '@/data/leaves';
import { nextPrefixedId, todayISO } from '@/lib/ids';

function dayCount(from: string, to: string) {
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  return Math.max(1, Math.round((b - a) / (1000 * 60 * 60 * 24)) + 1);
}

interface LeavesState {
  staffLeaves: StaffLeave[];
  studentLeaves: StudentLeave[];
  addStaffLeave: (input: Omit<StaffLeave, 'id' | 'status' | 'appliedOn' | 'hodStatus' | 'hodDate' | 'principalStatus' | 'principalDate' | 'days'> & { days?: number }) => StaffLeave;
  updateStaffLeave: (id: string, patch: Partial<StaffLeave>) => void;
  addStudentLeave: (input: Omit<StudentLeave, 'id' | 'status' | 'appliedOn' | 'approvedBy' | 'days'> & { days?: number }) => StudentLeave;
  updateStudentLeave: (id: string, patch: Partial<StudentLeave>) => void;
}

export const useLeavesStore = create<LeavesState>()(
  persist(
    (set, get) => ({
      staffLeaves: staffSeed,
      studentLeaves: studentSeed,
      addStaffLeave: (input) => {
        const item: StaffLeave = {
          ...input,
          id: nextPrefixedId('SLV', get().staffLeaves.map((l) => l.id)),
          days: input.days ?? dayCount(input.from, input.to),
          status: 'Pending',
          appliedOn: todayISO(),
          hodStatus: 'Pending',
          hodDate: '',
          principalStatus: 'Pending',
          principalDate: '',
        };
        set({ staffLeaves: [item, ...get().staffLeaves] });
        return item;
      },
      updateStaffLeave: (id, patch) =>
        set({ staffLeaves: get().staffLeaves.map((l) => (l.id === id ? { ...l, ...patch } : l)) }),
      addStudentLeave: (input) => {
        const item: StudentLeave = {
          ...input,
          id: nextPrefixedId('LV', get().studentLeaves.map((l) => l.id)),
          days: input.days ?? dayCount(input.fromDate, input.toDate),
          status: 'Pending',
          appliedOn: todayISO(),
          approvedBy: '',
        };
        set({ studentLeaves: [item, ...get().studentLeaves] });
        return item;
      },
      updateStudentLeave: (id, patch) =>
        set({ studentLeaves: get().studentLeaves.map((l) => (l.id === id ? { ...l, ...patch } : l)) }),
    }),
    { name: 'educlave-leaves', storage: createJSONStorage(() => localStorage) }
  )
);
