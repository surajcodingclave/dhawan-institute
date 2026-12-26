'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import {
  SCHOOL_NAME,
  SCHOOL_ADDRESS,
  SCHOOL_PHONE,
  SCHOOL_EMAIL,
  ACADEMIC_YEAR,
  BOARD,
  AFFILIATION_NO,
} from '@/lib/constants';

export interface SchoolSettings {
  schoolName: string;
  address: string;
  phone: string;
  email: string;
  academicYear: string;
  board: string;
  affiliationNo: string;
  smsProvider: string;
  smsApiKey: string;
  smsSenderId: string;
  smsBalance: string;
  smtpHost: string;
  smtpPort: string;
  smtpUsername: string;
  smtpPassword: string;
  paymentProvider: string;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  webhookUrl: string;
  autoBackup: boolean;
  lastBackup: string;
  lastBackupSize: string;
}

const defaults: SchoolSettings = {
  schoolName: SCHOOL_NAME,
  address: SCHOOL_ADDRESS,
  phone: SCHOOL_PHONE,
  email: SCHOOL_EMAIL,
  academicYear: ACADEMIC_YEAR,
  board: BOARD,
  affiliationNo: AFFILIATION_NO,
  smsProvider: 'Fast2SMS',
  smsApiKey: '',
  smsSenderId: 'DHAWAN',
  smsBalance: '2,450',
  smtpHost: 'smtp.gmail.com',
  smtpPort: '587',
  smtpUsername: 'noreply@dhawaninstitute.in',
  smtpPassword: '',
  paymentProvider: 'Razorpay',
  razorpayKeyId: '',
  razorpayKeySecret: '',
  webhookUrl: '',
  autoBackup: true,
  lastBackup: '',
  lastBackupSize: '',
};

interface SettingsState extends SchoolSettings {
  update: (patch: Partial<SchoolSettings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      update: (patch) => set(patch),
      reset: () => set(defaults),
    }),
    {
      name: 'educlave-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
