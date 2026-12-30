'use client';

import { useAcademicStore } from './academic-store';
import { useAdmissionsStore } from './admissions-store';
import { useAnnouncementsStore } from './announcements-store';
import { useAssignmentsStore } from './assignments-store';
import { useAttendanceStore } from './attendance-store';
import { useExamsStore } from './exams-store';
import { useFamiliesStore } from './families-store';
import { useFeesStore } from './fees-store';
import { useFinanceStore } from './finance-store';
import { useLeavesStore } from './leaves-store';
import { useLibraryStore } from './library-store';
import { useMessagesStore } from './messages-store';
import { useOnlineClassesStore } from './online-classes-store';
import { useOnlineExamsStore } from './online-exams-store';
import { useSchoolsStore } from './schools-store';
import { useSettingsStore } from './settings-store';
import { useStudentsStore } from './students-store';
import { useTeachersStore } from './teachers-store';
import { useTimetableStore } from './timetable-store';
import { useTransportStore } from './transport-store';
import { useUsersStore } from './users-store';
import { useWebsiteStore } from './website-store';

const stores = [
  useAcademicStore, useAdmissionsStore, useAnnouncementsStore, useAssignmentsStore,
  useAttendanceStore, useExamsStore, useFamiliesStore, useFeesStore, useFinanceStore,
  useLeavesStore, useLibraryStore, useMessagesStore, useOnlineClassesStore, useOnlineExamsStore,
  useSchoolsStore, useSettingsStore, useStudentsStore, useTeachersStore, useTimetableStore,
  useTransportStore, useUsersStore, useWebsiteStore,
];

export function appStoresHydrated() {
  return stores.every((store) => store.persist.hasHydrated());
}

export async function rehydrateAppStores() {
  await Promise.all(stores.map((store) => store.persist.rehydrate()));
}

export function onAppStoresHydrated(callback: () => void) {
  if (appStoresHydrated()) { callback(); return () => undefined; }
  const unsubs = stores.map((store) => store.persist.onFinishHydration(() => {
    if (appStoresHydrated()) callback();
  }));
  return () => unsubs.forEach((unsub) => unsub());
}
