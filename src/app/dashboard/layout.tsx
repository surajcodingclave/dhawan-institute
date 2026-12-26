'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { DashboardTopbar } from '@/components/dashboard/dashboard-topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const permitted = !!user && (user.role === 'super-admin' || pathname === `/dashboard/${user.role}` || pathname.startsWith(`/dashboard/${user.role}/`));
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const setHasHydrated = useAuthStore((s) => s.setHasHydrated);
  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!active) return;
        if (response.ok && payload?.user) login(payload.user);
        else logout();
        setHasHydrated(true);
      })
      .catch(() => { if (active) { logout(); setHasHydrated(true); } });
    return () => { active = false; };
  }, [login, logout, setHasHydrated]);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
    }
  }, [hasHydrated, isAuthenticated, router, pathname]);

  useEffect(() => {
    if (hasHydrated && isAuthenticated && user && !permitted) router.replace(`/dashboard/${user.role}`);
  }, [hasHydrated, isAuthenticated, user, permitted, router]);

  // Show loader while hydrating from localStorage OR while redirecting
  if (!hasHydrated || !isAuthenticated || !permitted) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-hidden">
      <TooltipProvider>
        <SidebarProvider>
          <DashboardSidebar />
          <SidebarInset>
            <DashboardTopbar />
            <main className="min-w-0 w-full flex-1 overflow-x-hidden p-3 sm:p-4 md:p-6">
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </div>
  );
}
