'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { periods as periodSeed, classTimetable as timetableSeed, type Period, type ClassTimetable, type TimetableSlot } from '@/data/timetable';

interface TimetableState {
  periods: Period[];
  timetables: ClassTimetable[];
  updateSlot: (classNum: number, section: string, day: string, periodNo: number, slot: TimetableSlot) => void;
  upsertTimetable: (tt: ClassTimetable) => void;
  removeBatchTimetables: (classNum: number) => void;
  updatePeriod: (periodNo: number, patch: Partial<Period>) => void;
}

export const useTimetableStore = create<TimetableState>()(
  persist(
    (set, get) => ({
      periods: periodSeed,
      timetables: [timetableSeed],
      updateSlot: (classNum, section, day, periodNo, slot) =>
        set({
          timetables: get().timetables.map((tt) => {
            if (tt.class !== classNum || tt.section !== section) return tt;
            return {
              ...tt,
              schedule: tt.schedule.map((d) =>
                d.day === day
                  ? { ...d, slots: d.slots.map((s) => (s.periodNo === periodNo ? slot : s)) }
                  : d
              ),
            };
          }),
        }),
      upsertTimetable: (tt) => {
        const others = get().timetables.filter((t) => !(t.class === tt.class && t.section === tt.section));
        set({ timetables: [...others, tt] });
      },
      removeBatchTimetables: (classNum) => set({ timetables: get().timetables.filter((tt) => tt.class !== classNum) }),
      updatePeriod: (periodNo, patch) =>
        set({ periods: get().periods.map((p) => (p.periodNo === periodNo ? { ...p, ...patch } : p)) }),
    }),
    { name: 'educlave-timetable', storage: createJSONStorage(() => localStorage) }
  )
);
