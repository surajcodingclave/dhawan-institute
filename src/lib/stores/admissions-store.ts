'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  applications as seed,
  eligibilityCriteria as eligibilitySeed,
  seatAvailability as seatsSeed,
  ADMISSION_STAGES,
  type ApplicationExtended,
  type AdmissionStage,
  type EligibilityCriteria,
  type SeatAvailability,
} from '@/data/admissions';
import { inquiries as inquirySeed, type Inquiry } from '@/data/inquiries';
import { nextPrefixedId, nextApplicationNo, todayISO } from '@/lib/ids';

interface AdmissionsState {
  applications: ApplicationExtended[];
  eligibility: EligibilityCriteria[];
  seats: SeatAvailability[];
  inquiries: Inquiry[];
  addApplication: (input: Omit<ApplicationExtended, 'id' | 'applicationNo'> & { applicationNo?: string }) => ApplicationExtended;
  updateApplication: (id: string, patch: Partial<ApplicationExtended>) => void;
  setStage: (id: string, stage: AdmissionStage) => void;
  removeApplication: (id: string) => void;
  addInquiry: (input: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => Inquiry;
  updateInquiry: (id: string, patch: Partial<Inquiry>) => void;
  updateSeats: (className: string, patch: Partial<SeatAvailability>) => void;
  updateEligibility: (className: string, patch: Partial<EligibilityCriteria>) => void;
}

export const useAdmissionsStore = create<AdmissionsState>()(
  persist(
    (set, get) => ({
      applications: seed,
      eligibility: eligibilitySeed,
      seats: seatsSeed,
      inquiries: inquirySeed,
      addApplication: (input) => {
        const id = nextPrefixedId('', get().applications.map((a) => a.id)) || String(get().applications.length + 1);
        const application: ApplicationExtended = {
          ...input,
          id: String(get().applications.length + 1),
          applicationNo: input.applicationNo ?? nextApplicationNo(get().applications.map((a) => a.applicationNo)),
          appliedDate: input.appliedDate || todayISO(),
          documents: input.documents ?? [],
        };
        void id;
        set({ applications: [application, ...get().applications] });
        return application;
      },
      updateApplication: (id, patch) =>
        set({ applications: get().applications.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
      setStage: (id, stage) => {
        if (!ADMISSION_STAGES.includes(stage)) return;
        set({ applications: get().applications.map((a) => (a.id === id ? { ...a, stage } : a)) });
      },
      removeApplication: (id) => set({ applications: get().applications.filter((a) => a.id !== id) }),
      addInquiry: (input) => {
        const inquiry: Inquiry = {
          ...input,
          id: nextPrefixedId('INQ', get().inquiries.map((i) => i.id)),
          createdAt: todayISO(),
          status: 'New',
        };
        set({ inquiries: [inquiry, ...get().inquiries] });
        return inquiry;
      },
      updateInquiry: (id, patch) =>
        set({ inquiries: get().inquiries.map((i) => (i.id === id ? { ...i, ...patch } : i)) }),
      updateSeats: (className, patch) =>
        set({
          seats: get().seats.map((s) =>
            s.class === className
              ? {
                  ...s,
                  ...patch,
                  available: (patch.totalSeats ?? s.totalSeats) - (patch.filled ?? s.filled),
                }
              : s
          ),
        }),
      updateEligibility: (className, patch) =>
        set({
          eligibility: get().eligibility.map((e) => (e.class === className ? { ...e, ...patch } : e)),
        }),
    }),
    { name: 'educlave-admissions', storage: createJSONStorage(() => localStorage) }
  )
);
