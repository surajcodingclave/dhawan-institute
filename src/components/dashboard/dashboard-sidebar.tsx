'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useAuthStore, type UserRole } from '@/lib/store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Building2,
  Users,
  Globe,
  Settings,
  CreditCard,
  BarChart3,
  Cog,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
  IndianRupee,
  Calendar,
  Bus,
  MessageSquare,
  UserPlus,
  Video,
  FileEdit,
  FileText,
  PenLine,
  CalendarOff,
  FileBarChart,
  Wallet,
  Receipt,
  FileCheck,
  User,
  Award,
  ArrowLeftRight,
  AlertTriangle,
  PlusCircle,
  LogOut,
  GraduationCap as SchoolIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

const navigationByRole: Record<UserRole, NavItem[]> = {
  'super-admin': [
    { title: 'Dashboard', href: '/dashboard/super-admin', icon: LayoutDashboard },
    { title: 'Coaching Management', href: '/dashboard/super-admin/schools', icon: Building2 },
    { title: 'User Management', href: '/dashboard/super-admin/users', icon: Users },
    { title: 'Staff & Teachers', href: '/dashboard/super-admin/staff', icon: Users },
    { title: 'Students', href: '/dashboard/super-admin/students', icon: Users },
    { title: 'Website CMS', href: '/dashboard/super-admin/website-cms', icon: Globe },
    { title: 'Reports', href: '/dashboard/super-admin/reports', icon: BarChart3 },
    { title: 'System Settings', href: '/dashboard/super-admin/settings', icon: Cog },
  ],
  admin: [
    { title: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
    { title: 'Staff / HR', href: '/dashboard/admin/staff', icon: Users },
    { title: 'Batches & Subjects', href: '/dashboard/admin/academic-config', icon: Settings },
    { title: 'Students', href: '/dashboard/admin/students', icon: GraduationCap },
    { title: 'Online Examinations', href: '/dashboard/admin/online-exams', icon: FileCheck },
    { title: 'Attendance', href: '/dashboard/admin/attendance', icon: ClipboardCheck },
    { title: 'Academics', href: '/dashboard/admin/academics', icon: BookOpen },
    { title: 'Fees', href: '/dashboard/admin/fees', icon: IndianRupee },
    { title: 'Payment Receipts', href: '/dashboard/admin/fee-receipts', icon: Receipt },
    { title: 'Timetable', href: '/dashboard/admin/timetable', icon: Calendar },
    { title: 'Communication', href: '/dashboard/admin/communication', icon: MessageSquare },
    { title: 'Teacher Leave', href: '/dashboard/admin/leave', icon: CalendarOff },
    { title: 'Online Classes', href: '/dashboard/admin/admissions', icon: Video },
    { title: 'Reports', href: '/dashboard/admin/reports', icon: BarChart3 },
  ],
  teacher: [
    { title: 'Dashboard', href: '/dashboard/teacher', icon: LayoutDashboard },
    { title: 'Attendance', href: '/dashboard/teacher/attendance', icon: ClipboardCheck },
    { title: 'Online Examinations', href: '/dashboard/teacher/online-exams', icon: FileCheck },
    { title: 'Marks Entry', href: '/dashboard/teacher/marks', icon: FileEdit },
    { title: 'Report Cards', href: '/dashboard/teacher/report-cards', icon: FileText },
    { title: 'Assignments', href: '/dashboard/teacher/assignments', icon: PenLine },
    { title: 'My Timetable', href: '/dashboard/teacher/timetable', icon: Calendar },
    { title: 'Online Classes', href: '/dashboard/teacher/online-classes', icon: Video },
    { title: 'My Students', href: '/dashboard/teacher/students', icon: Users },
    { title: 'Communication', href: '/dashboard/teacher/communication', icon: MessageSquare },
    { title: 'Leave', href: '/dashboard/teacher/leave', icon: CalendarOff },
  ],
  accountant: [
    { title: 'Dashboard', href: '/dashboard/accountant', icon: LayoutDashboard },
    { title: 'Fee Collection', href: '/dashboard/accountant/collection', icon: IndianRupee },
    { title: 'Family Fees', href: '/dashboard/accountant/family-fees', icon: Users },
    { title: 'Fee Reports', href: '/dashboard/accountant/fee-reports', icon: FileBarChart },
    { title: 'Fee Structure', href: '/dashboard/accountant/fee-structure', icon: Settings },
    { title: 'Payroll', href: '/dashboard/accountant/payroll', icon: Wallet },
    { title: 'Expenses', href: '/dashboard/accountant/expenses', icon: Receipt },
    { title: 'Financial Reports', href: '/dashboard/accountant/reports', icon: BarChart3 },
    { title: 'Receipts', href: '/dashboard/accountant/receipts', icon: FileCheck },
  ],
  student: [
    { title: 'Dashboard', href: '/dashboard/student', icon: LayoutDashboard },
    { title: 'My Profile', href: '/dashboard/student/profile', icon: User },
    { title: 'Attendance', href: '/dashboard/student/attendance', icon: ClipboardCheck },
    { title: 'Online Examinations', href: '/dashboard/student/online-exams', icon: FileCheck },
    { title: 'Exam Results', href: '/dashboard/student/results', icon: Award },
    { title: 'Timetable', href: '/dashboard/student/timetable', icon: Calendar },
    { title: 'Online Classes', href: '/dashboard/student/online-classes', icon: Video },
    { title: 'Messages', href: '/dashboard/student/communication', icon: MessageSquare },
    { title: 'Assignments', href: '/dashboard/student/assignments', icon: PenLine },
    { title: 'Fees', href: '/dashboard/student/fees', icon: IndianRupee },
  ],
  parent: [
    { title: 'Online Test Results', href: '/dashboard/parent/online-exams', icon: Award },
    { title: 'Dashboard', href: '/dashboard/parent', icon: LayoutDashboard },
    { title: 'My Children', href: '/dashboard/parent/children', icon: Users },
    { title: 'Attendance', href: '/dashboard/parent/attendance', icon: ClipboardCheck },
    { title: 'Academics', href: '/dashboard/parent/academics', icon: BookOpen },
    { title: 'Fees', href: '/dashboard/parent/fees', icon: IndianRupee },
    { title: 'Communication', href: '/dashboard/parent/communication', icon: MessageSquare },
    { title: 'Transport', href: '/dashboard/parent/transport', icon: Bus },
    { title: 'Apply Leave', href: '/dashboard/parent/leave', icon: CalendarOff },
  ],
  librarian: [
    { title: 'Dashboard', href: '/dashboard/librarian', icon: LayoutDashboard },
    { title: 'Book Catalog', href: '/dashboard/librarian/catalog', icon: BookOpen },
    { title: 'Issue / Return', href: '/dashboard/librarian/issue-return', icon: ArrowLeftRight },
    { title: 'Members', href: '/dashboard/librarian/members', icon: Users },
    { title: 'Overdue Books', href: '/dashboard/librarian/overdue', icon: AlertTriangle },
    { title: 'Reports', href: '/dashboard/librarian/reports', icon: BarChart3 },
    { title: 'Add Book', href: '/dashboard/librarian/add-book', icon: PlusCircle },
  ],
};

const roleLabelMap: Record<UserRole, string> = {
  'super-admin': 'Super Administrator',
  admin: 'Principal',
  teacher: 'Teacher',
  accountant: 'Accountant',
  student: 'Student',
  parent: 'Parent',
  librarian: 'Librarian',
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function DashboardSidebar() {
  const { setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();
  const schoolName = useSettingsStore((s) => s.schoolName);

  if (!user) return null;

  const navItems = navigationByRole[user.role] || [];

  const handleLogout = signOut;

  return (
    <Sidebar collapsible="icon" className="[--sidebar:#0f2348] [--sidebar-foreground:#e2e8f0] [--sidebar-accent:#1e3a66] [--sidebar-accent-foreground:#ffffff] [--sidebar-border:#294267] [&_[data-slot=sidebar-inner]]:bg-[#0f2348] [&_.text-muted-foreground]:text-blue-200/80 [&_[data-slot=sidebar-group-label]]:text-blue-200/70">
      <SidebarHeader className="p-4">
        <Link href={`/dashboard/${user.role}`} className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <SchoolIcon className="h-4 w-4" />
          </div>
          <div className="flex flex-col gap-0 group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-tight">EduClave</span>
            <span className="text-[11px] leading-tight text-muted-foreground">{schoolName}</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== `/dashboard/${user.role}` && pathname.startsWith(item.href + '/'));

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      className={isActive ? 'bg-blue-600 text-white hover:bg-blue-500 hover:text-white data-active:bg-blue-600 data-active:text-white' : 'text-slate-700 md:text-slate-200 hover:bg-blue-100 hover:text-blue-900 md:hover:bg-blue-900 md:hover:text-white'}
                      onClick={() => { router.push(item.href); setOpenMobile(false); }}
                      onMouseEnter={() => router.prefetch(item.href)}
                      onFocus={() => router.prefetch(item.href)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-3">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <Avatar size="default">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium">{user.name}</span>
            <span className="truncate text-xs text-muted-foreground">{roleLabelMap[user.role]}</span>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 group-data-[collapsible=icon]:hidden"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span className="sr-only">Logout</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
