'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  feeStructure as structureSeed,
  feeRecords as recordsSeed,
  familyPayments as paymentsSeed,
  CURRENT_BILLING_MONTH,
  CURRENT_DUE_DATE,
  type FeeStructure,
  type FeeRecord,
  type FamilyPayment,
} from '@/data/fees';
import { nextPrefixedId, todayISO } from '@/lib/ids';

function statusOf(paid: number, amount: number): FeeRecord['status'] {
  if (paid <= 0) return 'Pending';
  if (paid >= amount) return 'Paid';
  return 'Partial';
}

interface FeesState {
  feeStructure: FeeStructure[];
  feeRecords: FeeRecord[];
  familyPayments: FamilyPayment[];
  updateStructure: (classNum: number, patch: Partial<FeeStructure>) => void;
  addStructure: (row: FeeStructure) => void;
  collectFee: (recordId: string, amount: number, mode: NonNullable<FeeRecord['paymentMode']>) => FeeRecord | undefined;
  collectFamilyFees: (familyId: string, familyName: string, recordIds: string[], amount: number, mode: NonNullable<FeeRecord['paymentMode']>, remarks: string) => FamilyPayment;
  addFeeRecord: (record: Omit<FeeRecord, 'id'> & { id?: string }) => FeeRecord;
}

export const useFeesStore = create<FeesState>()(
  persist(
    (set, get) => ({
      feeStructure: structureSeed,
      feeRecords: recordsSeed,
      familyPayments: paymentsSeed,
      updateStructure: (classNum, patch) =>
        set({
          feeStructure: get().feeStructure.map((f) => {
            if (f.class !== classNum) return f;
            const next = { ...f, ...patch };
            const totalAnnual =
              next.tuitionFee + next.transportFee + next.examFee + next.sportsFee + next.labFee;
            return { ...next, totalAnnual, monthly: Math.round(totalAnnual / 12) };
          }),
        }),
      addStructure: (row) => set({ feeStructure: [...get().feeStructure, row] }),
      collectFee: (recordId, amount, mode) => {
        let updated: FeeRecord | undefined;
        set({
          feeRecords: get().feeRecords.map((r) => {
            if (r.id !== recordId) return r;
            const paid = Math.min(r.amount, r.paid + amount);
            const due = Math.max(0, r.amount - paid);
            updated = {
              ...r,
              paid,
              due,
              status: statusOf(paid, r.amount),
              paymentDate: todayISO(),
              paymentMode: mode,
              receiptNo: r.receiptNo ?? nextPrefixedId('REC-2026-', get().feeRecords.map((x) => x.receiptNo ?? '')),
            };
            return updated;
          }),
        });
        return updated;
      },
      collectFamilyFees: (familyId, familyName, recordIds, amount, mode, remarks) => {
        const records = get().feeRecords.filter((r) => recordIds.includes(r.id));
        let remaining = amount;
        const updated = get().feeRecords.map((r) => {
          if (!recordIds.includes(r.id) || remaining <= 0) return r;
          const pay = Math.min(r.due, remaining);
          remaining -= pay;
          const paid = r.paid + pay;
          const due = Math.max(0, r.amount - paid);
          return {
            ...r,
            paid,
            due,
            status: statusOf(paid, r.amount),
            paymentDate: todayISO(),
            paymentMode: mode,
            receiptNo: r.receiptNo ?? nextPrefixedId('REC-2026-', get().feeRecords.map((x) => x.receiptNo ?? '')),
          };
        });
        const payment: FamilyPayment = {
          id: nextPrefixedId('FPAY', get().familyPayments.map((p) => p.id)),
          familyId,
          familyName,
          amount,
          paymentDate: todayISO(),
          paymentMode: mode,
          receiptNo: nextPrefixedId('FAM-REC-2026-', get().familyPayments.map((p) => p.receiptNo)),
          studentIds: [...new Set(records.map((r) => r.studentId))],
          billingMonth: CURRENT_BILLING_MONTH,
          remarks,
        };
        set({ feeRecords: updated, familyPayments: [payment, ...get().familyPayments] });
        return payment;
      },
      addFeeRecord: (input) => {
        const record: FeeRecord = {
          ...input,
          id: input.id ?? nextPrefixedId('FEE', get().feeRecords.map((r) => r.id)),
          dueDate: input.dueDate || CURRENT_DUE_DATE,
          billingMonth: input.billingMonth || CURRENT_BILLING_MONTH,
        };
        set({ feeRecords: [...get().feeRecords, record] });
        return record;
      },
    }),
    { name: 'educlave-fees', storage: createJSONStorage(() => localStorage) }
  )
);
