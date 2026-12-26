import { toast } from 'sonner';
import { create } from 'zustand';

import type { AuthUser, UserRole } from '@/lib/types';

export type { UserRole, AuthUser };
export type User = AuthUser;

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
}

interface AuthStateWithHydration extends AuthState {
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthStateWithHydration>((set) => ({
  user: null,
  isAuthenticated: false,
  _hasHydrated: false,
  setHasHydrated: (state) => set({ _hasHydrated: state }),
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

export async function signOut() {
  try {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    if (!response.ok) throw new Error();
    useAuthStore.getState().logout();
    window.location.replace('/login');
  } catch {
    toast.error('Could not sign out. Please try again.');
  }
}
