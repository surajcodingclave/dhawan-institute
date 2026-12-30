import type { AcademicClass, BatchSubjectSchedule } from '@/data/academic-config';

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const ALL_TEACHERS = 'all';

export type TeacherDelay = { date: string; teacherId: string; delayMinutes: number };

export function weekdayOf(date: string) {
  return WEEKDAYS[new Date(`${date}T12:00:00`).getDay()];
}

export function formatRange(start?: string, end?: string) {
  const fmt = (value?: string) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'open';
  return `${fmt(start)} – ${fmt(end)}`;
}

export function overlapWindow(a: Pick<AcademicClass, 'startDate' | 'endDate'>, b: Pick<AcademicClass, 'startDate' | 'endDate'>) {
  const start = [a.startDate || '0000-01-01', b.startDate || '0000-01-01'].sort()[1];
  const end = [a.endDate || '9999-12-31', b.endDate || '9999-12-31'].sort()[0];
  if (start > end) return null;
  return { startDate: start === '0000-01-01' ? undefined : start, endDate: end === '9999-12-31' ? undefined : end };
}

export function batchActiveOn(batch: Pick<AcademicClass, 'startDate' | 'endDate'>, date: string) {
  if (batch.startDate && date < batch.startDate) return false;
  if (batch.endDate && date > batch.endDate) return false;
  return true;
}

export function dateRangesOverlap(a: Pick<AcademicClass, 'startDate' | 'endDate'>, b: Pick<AcademicClass, 'startDate' | 'endDate'>) {
  return !!overlapWindow(a, b);
}

export function addClock(time: string, minutes: number) {
  const [hours, mins] = time.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, hours * 60 + mins + minutes));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function isTemporaryActive(batch: AcademicClass, on = todayISO()) {
  const t = batch.temporaryTiming;
  return !!(t?.from && t?.to && t.schedule?.length && on >= t.from && on <= t.to);
}

export function slotOnWeekday(slot: BatchSubjectSchedule, weekday: string) {
  return slot.days.some((day) => day.toLowerCase().startsWith(weekday.slice(0, 3).toLowerCase()));
}

export function weeklySchedule(batch: AcademicClass) {
  return batch.schedule || [];
}

function applyDelay(slots: BatchSubjectSchedule[], delay: TeacherDelay | undefined, weekday: string) {
  if (!delay?.delayMinutes) return slots;
  return slots.map((slot) => {
    if (!slotOnWeekday(slot, weekday)) return slot;
    if (delay.teacherId !== ALL_TEACHERS && slot.teacherId !== delay.teacherId) return slot;
    return { ...slot, startTime: addClock(slot.startTime, delay.delayMinutes), endTime: addClock(slot.endTime, delay.delayMinutes) };
  });
}

export function effectiveSchedule(batch: AcademicClass, on = todayISO(), delays: TeacherDelay[] = []): BatchSubjectSchedule[] {
  const override = batch.dayOverrides?.find((item) => item.date === on);
  const base = override?.schedule || (isTemporaryActive(batch, on) ? batch.temporaryTiming!.schedule : weeklySchedule(batch));
  if (!batchActiveOn(batch, on)) return base;
  const weekday = weekdayOf(on);
  const allDelay = delays.find((item) => item.date === on && item.teacherId === ALL_TEACHERS);
  const teacherDelay = delays.find((item) => item.date === on && item.teacherId !== ALL_TEACHERS);
  return applyDelay(applyDelay(base, allDelay, weekday), teacherDelay, weekday);
}

export function slotsOverlap(a: BatchSubjectSchedule, b: BatchSubjectSchedule) {
  return !!(a.teacherId && a.teacherId === b.teacherId
    && a.days.some((day) => b.days.some((other) => other.toLowerCase() === day.toLowerCase()))
    && a.startTime < b.endTime && b.startTime < a.endTime);
}

export type ScheduleClash = {
  teacherName: string;
  subject: string;
  time: string;
  days: string;
  otherBatchId: string;
  otherBatchName: string;
  otherSubject: string;
  otherTime: string;
  sameBatch: boolean;
  windowStart?: string;
  windowEnd?: string;
};

export function findScheduleClashes(
  schedule: BatchSubjectSchedule[],
  batches: AcademicClass[],
  current?: { id?: string; startDate?: string; endDate?: string },
) {
  const clashes: ScheduleClash[] = [];
  const describe = (slot: BatchSubjectSchedule) => `${slot.startTime}–${slot.endTime}`;
  const range = { startDate: current?.startDate, endDate: current?.endDate };
  schedule.forEach((slot, index) => {
    schedule.slice(index + 1).forEach((other) => {
      if (!slotsOverlap(slot, other)) return;
      clashes.push({
        teacherName: slot.teacherName || 'Teacher',
        subject: slot.subject, time: describe(slot), days: slot.days.join(', '),
        otherBatchId: current?.id || '', otherBatchName: 'this batch',
        otherSubject: other.subject, otherTime: describe(other), sameBatch: true,
        windowStart: current?.startDate, windowEnd: current?.endDate,
      });
    });
    batches.filter((batch) => batch.id !== current?.id && dateRangesOverlap(range, batch)).forEach((batch) => {
      weeklySchedule(batch).forEach((other) => {
        if (!slotsOverlap(slot, other)) return;
        const window = overlapWindow(range, batch);
        clashes.push({
          teacherName: slot.teacherName || other.teacherName || 'Teacher',
          subject: slot.subject, time: describe(slot), days: slot.days.join(', '),
          otherBatchId: batch.id, otherBatchName: batch.name,
          otherSubject: other.subject, otherTime: describe(other), sameBatch: false,
          windowStart: window?.startDate || batch.startDate, windowEnd: window?.endDate || batch.endDate,
        });
      });
    });
  });
  return clashes;
}

export type DelayPreview = {
  batchId: string;
  batchName: string;
  subject: string;
  from: string;
  to: string;
  newFrom: string;
  newTo: string;
};

export function previewTeacherDelay(batches: AcademicClass[], delay: TeacherDelay, delays: TeacherDelay[] = []): DelayPreview[] {
  const day = weekdayOf(delay.date);
  const rows: DelayPreview[] = [];
  const without = delays.filter((item) => !(item.date === delay.date && item.teacherId === delay.teacherId));
  batches.filter((batch) => batchActiveOn(batch, delay.date)).forEach((batch) => {
    effectiveSchedule(batch, delay.date, without).forEach((slot) => {
      if (!slotOnWeekday(slot, day)) return;
      if (delay.teacherId !== ALL_TEACHERS && slot.teacherId !== delay.teacherId) return;
      rows.push({
        batchId: batch.id, batchName: batch.name, subject: slot.subject,
        from: slot.startTime, to: slot.endTime,
        newFrom: addClock(slot.startTime, delay.delayMinutes), newTo: addClock(slot.endTime, delay.delayMinutes),
      });
    });
  });
  return rows.sort((a, b) => a.newFrom.localeCompare(b.newFrom));
}

export function swappedDaySchedules(a: AcademicClass, b: AcademicClass, date: string, delays: TeacherDelay[] = []) {
  const day = weekdayOf(date);
  const copy = (batch: AcademicClass, other: AcademicClass) => {
    const mine = effectiveSchedule(batch, date, delays).filter((slot) => slotOnWeekday(slot, day)).sort((x, y) => x.startTime.localeCompare(y.startTime));
    const theirs = effectiveSchedule(other, date, delays).filter((slot) => slotOnWeekday(slot, day)).sort((x, y) => x.startTime.localeCompare(y.startTime));
    const rest = (batch.schedule || []).filter((slot) => !slotOnWeekday(slot, day));
    const swapped = mine.map((slot, index) => {
      const pair = theirs[index];
      return pair ? { ...slot, startTime: pair.startTime, endTime: pair.endTime } : slot;
    });
    return [...rest, ...swapped];
  };
  return { aSchedule: copy(a, b), bSchedule: copy(b, a) };
}

export function upsertDayOverride(batch: AcademicClass, date: string, schedule: BatchSubjectSchedule[]) {
  return [...(batch.dayOverrides || []).filter((item) => item.date !== date), { date, schedule }];
}
