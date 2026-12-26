'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  monthlyStats as monthlySeed,
  dailyRecords as dailySeed,
  studentAttendance as studentSeed,
  type MonthlyStats,
  type DailyRecord,
  type StudentAttendance,
  type ClassAttendance,
} from '@/data/attendance';
import { todayISO } from '@/lib/ids';

export interface AttendanceMark {
  studentId: string;
  studentName: string;
  class: number;
  section: string;
  status: 'present' | 'absent' | 'late';
  markedAt?: string;
}

interface AttendanceState {
  monthlyStats: MonthlyStats[];
  dailyRecords: DailyRecord[];
  studentAttendance: StudentAttendance[];
  marks: Record<string, AttendanceMark[]>;
  submitClassAttendance: (date: string, classNum: number, section: string, marks: AttendanceMark[]) => void;
  updateStudentStats: (studentId: string, patch: Partial<StudentAttendance>) => void;
}

function keyFor(date: string, classNum: number, section: string) {
  return `${date}:${classNum}-${section}`;
}

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set, get) => ({
      monthlyStats: monthlySeed,
      dailyRecords: dailySeed,
      studentAttendance: studentSeed,
      marks: {},
      submitClassAttendance: (date, classNum, section, marks) => {
        const timestamp = new Date().toISOString();
        const stampedMarks = marks.map((mark) => ({ ...mark, markedAt: timestamp }));
        const present = marks.filter((m) => m.status === 'present' || m.status === 'late').length;
        const absent = marks.filter((m) => m.status === 'absent').length;
        const row: ClassAttendance = { class: classNum, section, present, absent, total: marks.length };

        const daily = [...get().dailyRecords];
        const existing = daily.find((d) => d.date === date);
        if (existing) {
          existing.classWise = [...existing.classWise.filter((c) => !(c.class === classNum && c.section === section)), row];
        } else {
          daily.unshift({ date: date || todayISO(), classWise: [row] });
        }

        const existingStats = get().studentAttendance;
        const studentAttendance = [...existingStats, ...marks.filter((mark) => !existingStats.some((s) => s.studentId === mark.studentId)).map((mark) => ({ studentId: mark.studentId, studentName: mark.studentName, class: mark.class, section: mark.section, totalPresent: 0, totalAbsent: 0, totalDays: 0, percentage: 0 }))].map((s) => {
          const mark = marks.find((m) => m.studentId === s.studentId);
          if (!mark) return s;
          const already = get().marks[keyFor(date, classNum, section)]?.some((m) => m.studentId === s.studentId);
          if (already) return s;
          const presentInc = mark.status === 'absent' ? 0 : 1;
          const absentInc = mark.status === 'absent' ? 1 : 0;
          const totalDays = s.totalDays + 1;
          const totalPresent = s.totalPresent + presentInc;
          const totalAbsent = s.totalAbsent + absentInc;
          return {
            ...s,
            totalPresent,
            totalAbsent,
            totalDays,
            percentage: Math.round((totalPresent / totalDays) * 1000) / 10,
          };
        });

        set({
          dailyRecords: daily,
          studentAttendance,
          marks: { ...get().marks, [keyFor(date, classNum, section)]: stampedMarks },
        });
      },
      updateStudentStats: (studentId, patch) =>
        set({
          studentAttendance: get().studentAttendance.map((s) => (s.studentId === studentId ? { ...s, ...patch } : s)),
        }),
    }),
    { name: 'educlave-attendance', storage: createJSONStorage(() => localStorage) }
  )
);
