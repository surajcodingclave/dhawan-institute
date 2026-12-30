'use client';

import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { DEFAULT_PARENT_FAMILY_ID } from '@/data/families';

export function useCurrentStudent() {
  const user = useAuthStore((s) => s.user);
  const students = useStudentsStore((s) => s.students);
  if (!user) return null;
  return students.find((s) => s.id === user.studentId)
    || students.find((s) => !!user.email && (s.email || '').toLowerCase() === user.email.toLowerCase())
    || null;
}

export function useCurrentFamily() {
  const user = useAuthStore((s) => s.user);
  const families = useFamiliesStore((s) => s.families);
  const students = useStudentsStore((s) => s.students);
  const id = user?.familyId ?? DEFAULT_PARENT_FAMILY_ID;
  const family = families.find((f) => f.id === id) ?? families[0] ?? null;
  const children = students
    .filter((s) => s.familyId === id && s.status === 'active')
    .sort((a, b) => a.siblingOrder - b.siblingOrder);
  return { family, children, familyId: id };
}

export function useCurrentTeacher() {
  const user = useAuthStore((s) => s.user);
  const teachers = useTeachersStore((s) => s.teachers);
  const id = user?.teacherId;
  return id ? teachers.find((t) => t.id === id) ?? null : null;
}
