'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { superAdminStats, recentActivities } from '@/data/dashboard-stats';
import { useSchoolsStore } from '@/lib/stores/schools-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useUsersStore } from '@/lib/stores/users-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { downloadJSON } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Building2, Users, UserCheck, Activity, MonitorSmartphone, HardDrive,
  Plus, Shield, Database, Mail, MessageSquare, CreditCard,
  CheckCircle2, AlertTriangle, Clock, Server, Cpu, MemoryStick,
  HardDriveIcon, Wifi, TrendingUp,
} from 'lucide-react';

const monthlyActiveUsers = [
  { month: 'Apr', users: 890 },
  { month: 'May', users: 920 },
  { month: 'Jun', users: 980 },
  { month: 'Jul', users: 1050 },
  { month: 'Aug', users: 1100 },
  { month: 'Sep', users: 1150 },
  { month: 'Oct', users: 1200 },
  { month: 'Nov', users: 1180 },
  { month: 'Dec', users: 1220 },
  { month: 'Jan', users: 1250 },
  { month: 'Feb', users: 1247 },
  { month: 'Mar', users: 1300 },
];

const services = [
  { name: 'Database Server', status: 'Online', icon: Database, uptime: '99.99%' },
  { name: 'Email Service', status: 'Active', icon: Mail, uptime: '99.95%' },
  { name: 'SMS Gateway', status: 'Active', icon: MessageSquare, uptime: '99.90%' },
  { name: 'Payment Gateway', status: 'Active', icon: CreditCard, uptime: '99.97%' },
  { name: 'CDN / File Storage', status: 'Online', icon: HardDrive, uptime: '100%' },
];

const serverMetrics = [
  { label: 'CPU Usage', value: 45, icon: Cpu, color: 'bg-blue-500' },
  { label: 'Memory', value: 62, icon: MemoryStick, color: 'bg-purple-500' },
  { label: 'Disk I/O', value: 67, icon: HardDriveIcon, color: 'bg-amber-500' },
  { label: 'Network', value: 23, icon: Wifi, color: 'bg-green-500' },
];

const systemLogs = `[2026-04-03 14:23:11] INFO: User principal@dpacademy.edu.in logged in
[2026-04-03 14:20:45] INFO: Fee payment processed #RCP-2026-0430
[2026-04-03 14:18:33] INFO: Attendance synced for Class 10-A (32 students)
[2026-04-03 14:15:02] WARN: SMS gateway latency spike detected (320ms)
[2026-04-03 14:12:19] INFO: Backup job #BKP-0403 completed successfully
[2026-04-03 14:10:55] INFO: New student admission #ADM-2026-1548 created
[2026-04-03 14:08:41] INFO: Report card generated for Class 9-B (28 students)
[2026-04-03 14:05:30] ERROR: Failed to send email to parent vikram@example.com - retrying
[2026-04-03 14:03:17] INFO: Library book returned #LIB-00234 by Aarav Mishra
[2026-04-03 14:00:00] INFO: Scheduled job - daily attendance summary executed`;

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const schoolCampuses = useSchoolsStore((s) => s.schools);
  const addSchool = useSchoolsStore((s) => s.addSchool);
  const students = useStudentsStore((s) => s.students);
  const teachers = useTeachersStore((s) => s.teachers);
  const users = useUsersStore((s) => s.users);
  const lastBackup = useSettingsStore((s) => s.lastBackup);
  const lastBackupSize = useSettingsStore((s) => s.lastBackupSize);
  const updateSettings = useSettingsStore((s) => s.update);

  const statCards = [
    {
      title: 'Total Centres',
      value: schoolCampuses.length,
      sub: '+1 this year',
      icon: Building2,
      gradient: 'from-purple-600 to-purple-400',
    },
    {
      title: 'Total Students',
      value: students.length.toLocaleString('en-IN'),
      sub: '+320 this session',
      icon: Users,
      gradient: 'from-blue-600 to-blue-400',
    },
    {
      title: 'Total Staff',
      value: teachers.length,
      sub: '+12 this quarter',
      icon: UserCheck,
      gradient: 'from-green-600 to-green-400',
    },
    {
      title: 'System Health',
      value: superAdminStats.systemHealth,
      sub: 'All systems normal',
      icon: Activity,
      gradient: 'from-emerald-600 to-emerald-400',
    },
    {
      title: 'Active Users',
      value: users.filter((u) => u.status === 'Active').length.toLocaleString('en-IN'),
      sub: 'Right now',
      icon: MonitorSmartphone,
      gradient: 'from-amber-600 to-amber-400',
    },
    {
      title: 'Storage Used',
      value: superAdminStats.storageUsed,
      sub: lastBackup ? `Last backup ${lastBackup}` : '28.4% utilised',
      icon: HardDrive,
      gradient: 'from-rose-600 to-rose-400',
    },
  ];

  // Add School form state
  const [schoolName, setSchoolName] = useState('');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [schoolCity, setSchoolCity] = useState('');
  const [schoolBoard, setSchoolBoard] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // System Backup form state
  const [backupType, setBackupType] = useState('');
  const [includeMedia, setIncludeMedia] = useState(false);
  const [backupNotes, setBackupNotes] = useState('');

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Administration</h1>
          <p className="text-muted-foreground">{dateStr}</p>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 px-3 py-1 text-green-700 border-green-300 bg-green-50">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          All Systems Operational
        </Badge>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className={`rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium opacity-90">{card.title}</span>
              <card.icon className="h-5 w-5 opacity-80" />
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs opacity-80 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* System Overview Chart */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">System Overview &mdash; Monthly Active Users</CardTitle>
            <div className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
              <TrendingUp className="h-4 w-4" />
              +46% YoY
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyActiveUsers}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#7c3aed"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#7c3aed' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Schools Overview */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Coaching Centres Overview</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {schoolCampuses.map((school) => (
            <Card key={school.id} className="rounded-2xl shadow-md">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold">{school.name}</h3>
                  <Badge variant="secondary" className="bg-green-50 text-green-700 text-xs">
                    {school.status}
                  </Badge>
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground mb-3">
                  <span>{school.students} students</span>
                  <span>{school.staff} staff</span>
                </div>
                <div className="h-[100px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { m: 'Students', s: school.students },
                      { m: 'Staff', s: school.staff },
                    ]}>
                      <XAxis dataKey="m" tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ borderRadius: '10px', fontSize: 12 }} />
                      <Bar dataKey="s" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service Status */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Service Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {services.map((svc) => (
              <div key={svc.name} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <svc.icon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{svc.name}</p>
                    <p className="text-xs text-muted-foreground">Uptime {svc.uptime}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-green-50 text-green-700 text-xs gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {svc.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Server Performance */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Server Performance</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {serverMetrics.map((m) => (
              <div key={m.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <m.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{m.label}</span>
                  </div>
                  <span className="text-sm font-bold">{m.value}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${m.color} transition-all`}
                    style={{ width: `${m.value}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-purple-600 to-purple-400 text-white shadow-md hover:opacity-90"
              onClick={() => setActiveDialog('add-school')}
            >
              <Plus className="h-5 w-5" />
              <span className="text-xs font-medium">Add Centre</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-blue-600 to-blue-400 text-white shadow-md hover:opacity-90"
              onClick={() => router.push('/dashboard/super-admin/users')}
            >
              <Users className="h-5 w-5" />
              <span className="text-xs font-medium">Manage Users</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-green-600 to-green-400 text-white shadow-md hover:opacity-90"
              onClick={() => setActiveDialog('system-backup')}
            >
              <Database className="h-5 w-5" />
              <span className="text-xs font-medium">System Backup</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-amber-600 to-amber-400 text-white shadow-md hover:opacity-90"
              onClick={() => setActiveDialog('view-logs')}
            >
              <Shield className="h-5 w-5" />
              <span className="text-xs font-medium">View Logs</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivities.slice(0, 10).map((activity, i) => {
              const colorMap: Record<string, { bg: string; text: string }> = {
                fee: { bg: 'bg-green-100', text: 'text-green-600' },
                attendance: { bg: 'bg-amber-100', text: 'text-amber-600' },
                admission: { bg: 'bg-blue-100', text: 'text-blue-600' },
                exam: { bg: 'bg-purple-100', text: 'text-purple-600' },
                announcement: { bg: 'bg-rose-100', text: 'text-rose-600' },
                staff: { bg: 'bg-teal-100', text: 'text-teal-600' },
              };
              const c = colorMap[activity.type] ?? colorMap.admission;
              const IconComp = activity.type === 'fee' ? CheckCircle2 : activity.type === 'attendance' ? AlertTriangle : Clock;

              return (
                <div key={i} className="flex items-start gap-3 py-2 border-b last:border-0">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${c.bg}`}>
                    <IconComp className={`h-4 w-4 ${c.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.user} &bull; {activity.time}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] capitalize shrink-0">
                    {activity.type}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add School Dialog */}
      <Dialog open={activeDialog === 'add-school'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Coaching Centre</DialogTitle>
            <DialogDescription>Register a new coaching centre in the system.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="school-name">Coaching Centre Name</Label>
              <Input id="school-name" placeholder="e.g. DPA - Aliganj Branch" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="school-address">Address</Label>
              <Input id="school-address" placeholder="Full street address" value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
              <Label htmlFor="school-city">City</Label>
              <Input id="school-city" placeholder="e.g. Delhi" value={schoolCity} onChange={(e) => setSchoolCity(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Board</Label>
                <Select value={schoolBoard} onValueChange={(v) => v && setSchoolBoard(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select board" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CBSE">CBSE</SelectItem>
                    <SelectItem value="ICSE">ICSE</SelectItem>
                    <SelectItem value="State">State Board</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact-person">Contact Person</Label>
              <Input id="contact-person" placeholder="Principal / Admin name" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="contact-phone">Phone</Label>
                <Input id="contact-phone" placeholder="+91 98765 43210" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input id="contact-email" type="email" placeholder="admin@school.edu" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!schoolName.trim() || !schoolAddress.trim()) {
                  toast.error('Centre name and address are required.');
                  return;
                }
                const address = [schoolAddress.trim(), schoolCity.trim()].filter(Boolean).join(', ');
                addSchool({
                  name: schoolName.trim(),
                  address,
                  students: 0,
                  staff: 0,
                  status: 'Active',
                  phone: contactPhone.trim() || undefined,
                  email: contactEmail.trim() || undefined,
                });
                toast.success(`Added ${schoolName.trim()}`);
                setActiveDialog(null);
                setSchoolName('');
                setSchoolAddress('');
                setSchoolCity('');
                setSchoolBoard('');
                setContactPerson('');
                setContactPhone('');
                setContactEmail('');
              }}
            >
              Save Centre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* System Backup Dialog */}
      <Dialog open={activeDialog === 'system-backup'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>System Backup</DialogTitle>
            <DialogDescription>Configure and start a system backup.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Backup Type</Label>
              <Select value={backupType} onValueChange={(v) => v && setBackupType(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select backup type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full">Full Backup</SelectItem>
                  <SelectItem value="Incremental">Incremental Backup</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={includeMedia}
                onClick={() => setIncludeMedia(!includeMedia)}
                className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${includeMedia ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground'}`}
              >
                {includeMedia && <CheckCircle2 className="h-3.5 w-3.5" />}
              </button>
              <Label className="cursor-pointer" onClick={() => setIncludeMedia(!includeMedia)}>Include media files</Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="backup-notes">Notes</Label>
              <Input id="backup-notes" placeholder="Optional backup notes" value={backupNotes} onChange={(e) => setBackupNotes(e.target.value)} />
            </div>
            {lastBackup && (
              <p className="text-xs text-muted-foreground">Last backup: {lastBackup}{lastBackupSize ? ` · ${lastBackupSize}` : ''}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button
              onClick={() => {
                const stamp = todayISO();
                const payload = {
                  type: backupType || 'Full',
                  includeMedia,
                  notes: backupNotes,
                  createdAt: stamp,
                  schools: schoolCampuses.length,
                  students: students.length,
                  teachers: teachers.length,
                  users: users.length,
                };
                downloadJSON(`educlave-backup-${stamp}.json`, payload);
                updateSettings({ lastBackup: stamp, lastBackupSize: lastBackupSize || '2.8 GB' });
                toast.success(`Backup created${backupType ? ` (${backupType})` : ''}${lastBackup ? ` · previous ${lastBackup}` : ''}`);
                setActiveDialog(null);
                setBackupType('');
                setIncludeMedia(false);
                setBackupNotes('');
              }}
            >
              Start Backup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Logs Dialog */}
      <Dialog open={activeDialog === 'view-logs'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>System Logs</DialogTitle>
            <DialogDescription>Recent system activity and audit log entries.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg bg-gray-950 p-4 overflow-x-auto">
            <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap leading-relaxed">
              {systemLogs}
            </pre>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
