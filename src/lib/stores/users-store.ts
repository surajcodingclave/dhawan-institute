'use client';

import '@/lib/fresh-start';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { portalUsers as seed, type PortalUser } from '@/data/portal-users';
import { nextPrefixedId, todayISO } from '@/lib/ids';
import type { AuthUser } from '@/lib/types';

interface UsersState {
  users: PortalUser[];
  addUser: (input: Omit<PortalUser, 'id' | 'lastLogin' | 'status'> & Partial<PortalUser>) => PortalUser;
  updateUser: (id: string, patch: Partial<PortalUser>) => void;
  removeUser: (id: string) => void;
  authenticate: (email: string, password: string) => AuthUser | null;
  touchLogin: (id: string) => void;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      users: seed,
      addUser: (input) => {
        const user: PortalUser = {
          ...input,
          avatar: input.avatar || '/images/avatars/admin.jpg',
          status: input.status ?? 'Active',
          id: input.id ?? nextPrefixedId('USR', get().users.map((u) => u.id)),
          lastLogin: input.lastLogin ?? '—',
        };
        set({ users: [...get().users, user] });
        return user;
      },
      updateUser: (id, patch) =>
        set({ users: get().users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }),
      removeUser: (id) => set({ users: get().users.filter((u) => u.id !== id) }),
      authenticate: (email, password) => {
        const found = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.status === 'Active'
        );
        if (!found) return null;
        return {
          instituteId: found.instituteId ?? (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('educlave-schools') || '{}').state?.schools?.find((centre: { adminUserId?: string; adminEmail?: string }) => centre.adminUserId === found.id || centre.adminEmail?.toLowerCase() === found.email.toLowerCase())?.id : undefined),
          id: found.id,
          name: found.name,
          email: found.email,
          role: found.role,
          avatar: found.avatar,
          designation: found.designation,
          studentId: found.studentId,
          familyId: found.familyId,
          teacherId: found.teacherId,
        };
      },
      touchLogin: (id) =>
        set({ users: get().users.map((u) => (u.id === id ? { ...u, lastLogin: todayISO() } : u)) }),
    }),
    {
      name: 'educlave-users-v2',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: () => ({ users: seed }),
    }
  )
);
