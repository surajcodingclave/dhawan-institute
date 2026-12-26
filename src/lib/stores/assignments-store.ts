'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { assignments as seed, type Assignment, type AssignmentSubmission } from '@/data/assignments';
import { nextPrefixedId, todayISO } from '@/lib/ids';

interface AssignmentsState {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  addAssignment: (input: Omit<Assignment, 'id' | 'submissions' | 'status'> & { id?: string }) => Assignment;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  removeAssignment: (id: string) => void;
  submitAssignment: (assignmentId: string, studentId: string, studentName: string) => AssignmentSubmission;
}

export const useAssignmentsStore = create<AssignmentsState>()(
  persist(
    (set, get) => ({
      assignments: seed,
      submissions: [],
      addAssignment: (input) => {
        const item: Assignment = {
          ...input,
          id: input.id ?? nextPrefixedId('ASG', get().assignments.map((a) => a.id)),
          submissions: 0,
          status: 'Active',
        };
        set({ assignments: [item, ...get().assignments] });
        return item;
      },
      updateAssignment: (id, patch) =>
        set({ assignments: get().assignments.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
      removeAssignment: (id) => set({ assignments: get().assignments.filter((a) => a.id !== id) }),
      submitAssignment: (assignmentId, studentId, studentName) => {
        const existing = get().submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
        if (existing) return existing;
        const assignment = get().assignments.find((a) => a.id === assignmentId);
        const late = assignment ? todayISO() > assignment.dueDate : false;
        const submission: AssignmentSubmission = {
          id: nextPrefixedId('SUB', get().submissions.map((s) => s.id)),
          assignmentId,
          studentId,
          studentName,
          submittedAt: todayISO(),
          status: late ? 'Late' : 'Submitted',
        };
        set({
          submissions: [submission, ...get().submissions],
          assignments: get().assignments.map((a) =>
            a.id === assignmentId ? { ...a, submissions: a.submissions + 1 } : a
          ),
        });
        return submission;
      },
    }),
    { name: 'educlave-assignments', storage: createJSONStorage(() => localStorage) }
  )
);
