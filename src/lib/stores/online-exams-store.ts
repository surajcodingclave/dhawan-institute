'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from './students-store';

export interface MCQ { id: string; text: string; options: string[]; correct: number }
export type ExamTemplate = 'navy-report' | 'indigo-card' | 'gold-certificate' | 'minimal';
export interface ExamRules {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  tabLock: boolean;
  autoSubmitOnTab: boolean;
}
export const defaultExamRules: ExamRules = {
  shuffleQuestions: true,
  shuffleOptions: true,
  tabLock: true,
  autoSubmitOnTab: true,
};
export interface OnlineExam {
  id: string;
  instituteId: string;
  creatorId: string;
  title: string;
  instructions: string;
  classNumber: number;
  section: string;
  batchName?: string;
  start: string;
  end: string;
  template: ExamTemplate | 'Classic' | 'Detailed';
  marks: number;
  negativeMarking?: boolean;
  negativeMarks?: number;
  rules?: ExamRules;
  questions: MCQ[];
}
export interface Attempt {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  familyId: string | null;
  answers: Record<string, number>;
  submittedAt: string;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maximum: number;
}
interface State {
  exams: OnlineExam[];
  attempts: Attempt[];
  schedule: (input: Omit<OnlineExam, 'id' | 'instituteId' | 'creatorId'>) => OnlineExam;
  submit: (examId: string, answers: Record<string, number>) => Attempt;
}

export const useOnlineExamsStore = create<State>()(persist((set, get) => ({
  exams: [],
  attempts: [],
  schedule: (input) => {
    const user = useAuthStore.getState().user;
    if (!user?.instituteId || !['admin', 'teacher'].includes(user.role)) throw new Error('A linked institute admin or teacher account is required.');
    if (!input.title.trim() || !Number.isInteger(input.classNumber) || input.classNumber < 1 || !Number.isFinite(input.marks) || input.marks <= 0) throw new Error('Enter a title, batch and positive marks per question.');
    if (!Number.isFinite(Date.parse(input.start)) || !Number.isFinite(Date.parse(input.end)) || Date.parse(input.start) >= Date.parse(input.end) || Date.parse(input.end) <= Date.now()) throw new Error('Choose a valid future exam window.');
    if (!input.questions.length || input.questions.some((q) => !q.text.trim() || q.options.length !== 4 || q.options.some((o) => !o.trim()) || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3)) throw new Error('Every question needs four options and one correct answer.');
    const exam: OnlineExam = {
      ...input,
      negativeMarking: !!input.negativeMarking,
      negativeMarks: input.negativeMarking ? Math.max(0, Number(input.negativeMarks) || 0) : 0,
      rules: { ...defaultExamRules, ...input.rules },
      id: crypto.randomUUID(),
      instituteId: user.instituteId,
      creatorId: user.id,
    };
    set({ exams: [...get().exams, exam] });
    return exam;
  },
  submit: (examId, answers) => {
    const user = useAuthStore.getState().user;
    const student = useStudentsStore.getState().students.find((s) => s.id === user?.studentId || (!!user?.email && (s.email || '').toLowerCase() === user.email.toLowerCase()));
    const exam = get().exams.find((e) => e.id === examId);
    if (!user || user.role !== 'student' || !student || student.status !== 'active' || !exam || student.class !== exam.classNumber) throw new Error('You are not eligible for this exam.');
    if (user.instituteId && exam.instituteId && exam.instituteId !== user.instituteId) throw new Error('You are not eligible for this exam.');
    if (Date.now() < Date.parse(exam.start) || Date.now() > Date.parse(exam.end)) throw new Error('The exam is outside its scheduled window.');
    if (get().attempts.some((a) => a.examId === examId && a.studentId === student.id)) throw new Error('You have already submitted this exam.');
    const clean: Record<string, number> = {};
    exam.questions.forEach((q) => { if (Number.isInteger(answers[q.id]) && answers[q.id] >= 0 && answers[q.id] <= 3) clean[q.id] = answers[q.id]; });
    const correct = exam.questions.filter((q) => clean[q.id] === q.correct).length;
    const skipped = exam.questions.filter((q) => clean[q.id] === undefined).length;
    const wrong = exam.questions.length - correct - skipped;
    const penalty = exam.negativeMarking ? wrong * (exam.negativeMarks || 0) : 0;
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      examId,
      studentId: student.id,
      studentName: student.name,
      familyId: student.familyId,
      answers: clean,
      submittedAt: new Date().toISOString(),
      correct,
      skipped,
      wrong,
      score: Math.max(0, correct * exam.marks - penalty),
      maximum: exam.questions.length * exam.marks,
    };
    set({ attempts: [...get().attempts, attempt] });
    return attempt;
  },
}), { name: 'educlave-online-exams', storage: createJSONStorage(() => localStorage) }));
