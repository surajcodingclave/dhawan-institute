'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  CURRENT_BILLING_MONTH,
  CURRENT_DUE_DATE,
  type FeeStructure,
  type FeeRecord,
  type FamilyPayment,
  type FeePayment,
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
  payments: FeePayment[];
  updateStructure: (classNum: number, patch: Partial<FeeStructure>) => void;
  addStructure: (row: FeeStructure) => void;
  collectFee: (recordId: string, amount: number, mode: NonNullable<FeeRecord['paymentMode']>) => FeeRecord | undefined;
  collectFamilyFees: (familyId: string, familyName: string, recordIds: string[], amount: number, mode: NonNullable<FeeRecord['paymentMode']>, remarks: string) => FamilyPayment;
  addFeeRecord: (record: Omit<FeeRecord, 'id'> & { id?: string }) => FeeRecord;
  payOnline: (input: {
    studentId: string;
    studentName: string;
    class: number;
    section: string;
    familyId: string | null;
    siblingOrder: number;
    courseFee: number;
    amount: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
    dummy: boolean;
  }) => FeePayment;
}

export const useFeesStore = create<FeesState>()(
  persist(
    (set, get) => ({
      feeStructure: [],
      feeRecords: [],
      familyPayments: [],
      payments: [],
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
        const record = get().feeRecords.find((r) => r.id === recordId);
        if (!record) return undefined;
        if (!Number.isFinite(amount) || amount <= 0 || amount > record.due) throw new Error('Enter an amount within the pending balance.');
        const receiptNo = nextPrefixedId('REC-' + new Date().getFullYear() + '-', [...get().feeRecords.map((r) => r.receiptNo ?? ''), ...get().payments.map((p) => p.receiptNo)]);
        const paid = record.paid + amount;
        const updated: FeeRecord = { ...record, paid, due: Math.max(0, record.amount - paid), status: statusOf(paid, record.amount), paymentDate: todayISO(), paymentMode: mode, receiptNo };
        const payment: FeePayment = {
          id: crypto.randomUUID(), feeRecordId: record.id, studentId: record.studentId, studentName: record.studentName,
          class: record.class, section: record.section, amount, status: 'Paid', receiptNo, paymentDate: new Date().toISOString(),
          paymentMode: mode, razorpayOrderId: '', razorpayPaymentId: '', dummy: false, remarks: 'Fee collected by the institute',
        };
        set({ feeRecords: get().feeRecords.map((r) => r.id === recordId ? updated : r), payments: [payment, ...get().payments] });
        return updated;
      },
      collectFamilyFees: (familyId, familyName, recordIds, amount, mode, remarks) => {
        const records = get().feeRecords.filter((r) => recordIds.includes(r.id) && r.familyId === familyId);
        const due = records.reduce((sum, r) => sum + r.due, 0);
        if (!Number.isFinite(amount) || amount <= 0 || amount > due) throw new Error('Enter an amount within the family pending balance.');
        const allocations: FeePayment[] = [];
        const receiptNumbers = [...get().feeRecords.map((r) => r.receiptNo ?? ''), ...get().payments.map((p) => p.receiptNo)];
        let remaining = amount;
        const updated = get().feeRecords.map((r) => {
          if (!records.some((record) => record.id === r.id) || remaining <= 0 || r.due <= 0) return r;
          const pay = Math.min(r.due, remaining);
          remaining -= pay;
          const receiptNo = nextPrefixedId('REC-' + new Date().getFullYear() + '-', receiptNumbers);
          receiptNumbers.push(receiptNo);
          allocations.push({ id: crypto.randomUUID(), feeRecordId: r.id, studentId: r.studentId, studentName: r.studentName, class: r.class, section: r.section, amount: pay, status: 'Paid', receiptNo, paymentDate: new Date().toISOString(), paymentMode: mode, razorpayOrderId: '', razorpayPaymentId: '', dummy: false, remarks: remarks || 'Family fee collection' });
          const paid = r.paid + pay;
          const due = Math.max(0, r.amount - paid);
          return {
            ...r,
            paid,
            due,
            status: statusOf(paid, r.amount),
            paymentDate: todayISO(),
            paymentMode: mode,
            receiptNo,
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
        set({ feeRecords: updated, familyPayments: [payment, ...get().familyPayments], payments: [...allocations, ...get().payments] });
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
      payOnline: (input) => {
        if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error('Enter a valid amount.');
        let records = get().feeRecords;
        const mine = records.filter((r) => r.studentId === input.studentId);
        const billed = mine.reduce((sum, r) => sum + r.amount, 0);
        const paidSoFar = mine.reduce((sum, r) => sum + r.paid, 0);
        const total = billed > 0 ? billed : input.courseFee;
        const pending = Math.max(0, total - paidSoFar);
        if (pending <= 0) throw new Error('No pending fee.');
        if (input.amount > pending) throw new Error('Amount cannot exceed pending fee.');
        if (!mine.length) {
          if (input.courseFee <= 0) throw new Error('Batch fee is not configured.');
          const invoice: FeeRecord = {
            id: nextPrefixedId('FEE', records.map((r) => r.id)),
            studentId: input.studentId,
            studentName: input.studentName,
            class: input.class,
            section: input.section,
            feeType: 'Monthly',
            billingMonth: CURRENT_BILLING_MONTH,
            grossAmount: input.courseFee,
            discountPercent: 0,
            discountAmount: 0,
            concessionType: null,
            familyId: input.familyId,
            siblingOrder: input.siblingOrder,
            amount: input.courseFee,
            paid: 0,
            due: input.courseFee,
            status: 'Pending',
            paymentDate: null,
            paymentMode: null,
            receiptNo: null,
            dueDate: todayISO(),
          };
          records = [...records, invoice];
        }
        let remaining = input.amount;
        const receiptNo = nextPrefixedId('REC-2026-', [...records.map((x) => x.receiptNo ?? ''), ...get().payments.map((p) => p.receiptNo)]);
        records = records.map((r) => {
          if (r.studentId !== input.studentId || remaining <= 0 || r.due <= 0) return r;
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
            paymentMode: 'Online',
            receiptNo: r.receiptNo ?? receiptNo,
          };
        });
        const payment: FeePayment = {
          id: nextPrefixedId('PAY', get().payments.map((p) => p.id)),
          studentId: input.studentId,
          studentName: input.studentName,
          class: input.class,
          section: input.section,
          amount: input.amount,
          status: 'Paid',
          receiptNo,
          paymentDate: new Date().toISOString(),
          paymentMode: 'Razorpay',
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          razorpaySignature: input.razorpaySignature,
          dummy: input.dummy,
          remarks: input.dummy ? 'Dummy Razorpay checkout (no live API keys)' : 'Razorpay',
        };
        set({ feeRecords: records, payments: [payment, ...get().payments] });
        return payment;
      },
    }),
    {
      name: 'educlave-fees',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const data = (persisted || {}) as Partial<FeesState>;
        return {
          ...current,
          ...data,
          feeStructure: data.feeStructure || [],
          feeRecords: data.feeRecords || [],
          familyPayments: data.familyPayments || [],
          payments: data.payments || [],
        };
      },
    }
  )
);
