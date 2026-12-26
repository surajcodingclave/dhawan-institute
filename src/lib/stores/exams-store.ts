'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { examTypes as examSeed, results as resultSeed, type ExamType, type ExamResult, type SubjectResult } from '@/data/exams';
import { nextPrefixedId } from '@/lib/ids';

function gradeFromPercent(pct: number): string {
  if (pct >= 91) return 'A+';
  if (pct >= 81) return 'A';
  if (pct >= 71) return 'B+';
  if (pct >= 61) return 'B';
  if (pct >= 51) return 'C+';
  if (pct >= 41) return 'C';
  if (pct >= 33) return 'D';
  return 'E';
}

function letterFromMarks(obtained: number, max: number): string {
  return gradeFromPercent((obtained / max) * 100);
}

interface ExamsState {
  examTypes: ExamType[];
  results: ExamResult[];
  addExam: (exam: Omit<ExamType, 'id'> & { id?: string }) => ExamType;
  updateExam: (id: string, patch: Partial<ExamType>) => void;
  removeExam: (id: string) => void;
  upsertResult: (result: ExamResult) => void;
  saveMarks: (studentId: string, studentName: string, classNum: number, section: string, examId: string, subjects: SubjectResult[]) => ExamResult;
}

export const useExamsStore = create<ExamsState>()(
  persist(
    (set, get) => ({
      examTypes: examSeed,
      results: resultSeed,
      addExam: (input) => {
        const exam: ExamType = {
          ...input,
          id: input.id ?? nextPrefixedId('EXAM', get().examTypes.map((e) => e.id)),
        };
        set({ examTypes: [...get().examTypes, exam] });
        return exam;
      },
      updateExam: (id, patch) =>
        set({ examTypes: get().examTypes.map((e) => (e.id === id ? { ...e, ...patch } : e)) }),
      removeExam: (id) => set({ examTypes: get().examTypes.filter((e) => e.id !== id) }),
      upsertResult: (result) => {
        const others = get().results.filter((r) => !(r.studentId === result.studentId && r.examId === result.examId));
        set({ results: [...others, result] });
      },
      saveMarks: (studentId, studentName, classNum, section, examId, subjects) => {
        const graded = subjects.map((s) => ({
          ...s,
          grade: letterFromMarks(s.obtainedMarks, s.maxMarks),
        }));
        const totalMarks = graded.reduce((sum, s) => sum + s.maxMarks, 0);
        const obtainedTotal = graded.reduce((sum, s) => sum + s.obtainedMarks, 0);
        const percentage = totalMarks ? Math.round((obtainedTotal / totalMarks) * 1000) / 10 : 0;
        const result: ExamResult = {
          studentId,
          studentName,
          class: classNum,
          section,
          examId,
          subjects: graded,
          totalMarks,
          obtainedTotal,
          percentage,
          rank: 0,
          grade: gradeFromPercent(percentage),
        };
        const others = get().results.filter((r) => !(r.studentId === studentId && r.examId === examId));
        const cohort = [...others.filter((r) => r.class === classNum && r.section === section && r.examId === examId), result]
          .sort((a, b) => b.percentage - a.percentage)
          .map((r, i) => ({ ...r, rank: i + 1 }));
        const rest = others.filter((r) => !(r.class === classNum && r.section === section && r.examId === examId));
        set({ results: [...rest, ...cohort] });
        return cohort.find((r) => r.studentId === studentId)!;
      },
    }),
    { name: 'educlave-exams', storage: createJSONStorage(() => localStorage) }
  )
);
