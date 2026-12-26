'use client';

import { usePathname, useRouter } from 'next/navigation';
import { signOut, useAuthStore } from '@/lib/store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  ChevronRight,
} from 'lucide-react';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: { label: string; href?: string }[] = [];

  if (segments.length === 0) return crumbs;

  // First segment is always "dashboard"
  crumbs.push({ label: 'Dashboard', href: undefined });

  // Build remaining crumbs
  for (let i = 1; i < segments.length; i++) {
    const segment = segments[i];
    const label = segment
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    if (i === segments.length - 1) {
      crumbs.push({ label });
    } else {
      const href = '/' + segments.slice(0, i + 1).join('/');
      crumbs.push({ label, href });
    }
  }

  return crumbs;
}

export function DashboardTopbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();
  const academicYear = useSettingsStore((s) => s.academicYear);
  const announcementCount = useAnnouncementsStore((s) => s.announcements.length);
  const inboxCount = useMessagesStore((s) => s.messages.length);
  const alertCount = Math.min(9, announcementCount + Math.min(inboxCount, 3));

  if (!user) return null;

  const breadcrumbs = getBreadcrumbs(pathname);

  const handleLogout = signOut;

  return (
    <header className="sticky top-0 z-40 flex h-14 min-w-0 shrink-0 items-center gap-1 border-b bg-background px-2 sm:gap-2 sm:px-4">
      {/* Mobile sidebar toggle */}
      <SidebarTrigger className="md:hidden" />

      <Separator orientation="vertical" className="mr-2 h-5 md:hidden" />

      {/* Breadcrumb */}
      <nav className="hidden min-w-0 items-center gap-1 overflow-hidden text-sm md:flex">
        {breadcrumbs.map((crumb, index) => (
          <span key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
            <span
              className={`truncate ${
                index === breadcrumbs.length - 1
                  ? 'font-medium text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Academic Year Badge */}
      <Badge variant="secondary" className="hidden sm:inline-flex">
        Academic Year: {academicYear}
      </Badge>

      {/* Search (decorative) */}
      <div className="hidden lg:flex">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            className="h-8 w-56 rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            readOnly
          />
        </div>
      </div>

      {/* Notification bell */}
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => router.push(`/dashboard/${user.role}`)}
      >
        <Bell className="h-4 w-4" />
        {alertCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {alertCount}
        </span>
        )}
        <span className="sr-only">Notifications</span>
      </Button>

      {/* User dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted focus:outline-none"
        >
          <Avatar size="sm">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm font-medium md:block">{user.name}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="bottom" sideOffset={8} className="w-[min(20rem,calc(100vw-1rem))]">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/${user.role}`)}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/${user.role}`)}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
