'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { expenses as seed, type Expense } from '@/data/expenses';
import { nextPrefixedId, todayISO } from '@/lib/ids';

export interface PayrollRun {
  id: string;
  month: string;
  year: number;
  processedAt: string;
  employeeCount: number;
  totalNet: number;
  status: 'Processed' | 'Pending';
}

interface FinanceState {
  expenses: Expense[];
  payrollRuns: PayrollRun[];
  addExpense: (input: Omit<Expense, 'id'> & { id?: string }) => Expense;
  updateExpense: (id: string, patch: Partial<Expense>) => void;
  removeExpense: (id: string) => void;
  addPayrollRun: (input: Omit<PayrollRun, 'id' | 'processedAt'> & { processedAt?: string }) => PayrollRun;
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      expenses: seed,
      payrollRuns: [],
      addExpense: (input) => {
        const item: Expense = {
          ...input,
          id: input.id ?? nextPrefixedId('EXP', get().expenses.map((e) => e.id)),
        };
        set({ expenses: [item, ...get().expenses] });
        return item;
      },
      updateExpense: (id, patch) =>
        set({ expenses: get().expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)) }),
      removeExpense: (id) => set({ expenses: get().expenses.filter((e) => e.id !== id) }),
      addPayrollRun: (input) => {
        const run: PayrollRun = {
          ...input,
          id: nextPrefixedId('PAY', get().payrollRuns.map((p) => p.id)),
          processedAt: input.processedAt ?? todayISO(),
        };
        set({ payrollRuns: [run, ...get().payrollRuns] });
        return run;
      },
    }),
    { name: 'educlave-finance', storage: createJSONStorage(() => localStorage) }
  )
);
