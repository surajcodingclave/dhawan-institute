'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { StatCard } from '@/components/dashboard/stat-card';
import { toast } from 'sonner';
import {
  ADMISSION_STAGES,
  statusLookup,
  type ApplicationExtended,
  type AdmissionStage,
} from '@/data/admissions';
import { useAdmissionsStore } from '@/lib/stores/admissions-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { downloadCsv } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  UserPlus,
  Eye,
  Check,
  X,
  ArrowRight,
  Search,
  Download,
  Printer,
  Send,
  TrendingUp,
  Users,
  CheckCircle2,
  Mail,
  MessageSquare,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const stageColors: Record<AdmissionStage, string> = {
  Inquiry: 'bg-gray-100 text-gray-700',
  Application: 'bg-blue-100 text-blue-700',
  'Document Verification': 'bg-amber-100 text-amber-700',
  'Entrance Test': 'bg-purple-100 text-purple-700',
  Interview: 'bg-cyan-100 text-cyan-700',
  Approved: 'bg-green-100 text-green-700',
  Enrolled: 'bg-emerald-100 text-emerald-700',
};

const stageHeaderColors: Record<AdmissionStage, string> = {
  Inquiry: 'bg-gray-500',
  Application: 'bg-blue-500',
  'Document Verification': 'bg-amber-500',
  'Entrance Test': 'bg-purple-500',
  Interview: 'bg-cyan-500',
  Approved: 'bg-green-500',
  Enrolled: 'bg-emerald-500',
};

function getStageBadge(stage: AdmissionStage) {
  return (
    <Badge className={`${stageColors[stage]} hover:${stageColors[stage]}`}>
      {stage}
    </Badge>
  );
}

const funnelData = [
  { stage: 'Inquiry', count: 85 },
  { stage: 'Application', count: 72 },
  { stage: 'Doc Verification', count: 58 },
  { stage: 'Entrance Test', count: 45 },
  { stage: 'Interview', count: 42 },
  { stage: 'Approved', count: 42 },
  { stage: 'Enrolled', count: 38 },
];

const sourceData = [
  { name: 'Walk-in', value: 30 },
  { name: 'Online', value: 40 },
  { name: 'Referral', value: 20 },
  { name: 'Advertisement', value: 10 },
];

const SOURCE_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];

const monthlyTrend = [
  { month: 'Oct', applications: 12 },
  { month: 'Nov', applications: 18 },
  { month: 'Dec', applications: 25 },
  { month: 'Jan', applications: 32 },
  { month: 'Feb', applications: 45 },
  { month: 'Mar', applications: 85 },
];

const sampleMessages = [
  {
    from: 'System',
    date: '2026-03-01',
    message: 'Application received and registration fee confirmed.',
  },
  {
    from: 'Admission Office',
    date: '2026-03-05',
    message: 'Documents verified. Please submit missing Transfer Certificate.',
  },
  {
    from: 'Parent',
    date: '2026-03-08',
    message: 'TC has been dispatched from previous school. Will submit by March 12.',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdmissionsPage() {
  const applications = useAdmissionsStore((s) => s.applications);
  const seats = useAdmissionsStore((s) => s.seats);
  const addApplication = useAdmissionsStore((s) => s.addApplication);
  const setStage = useAdmissionsStore((s) => s.setStage);
  const addStudent = useStudentsStore((s) => s.addStudent);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const students = useStudentsStore((s) => s.students);

  // Modal state
  const [viewApp, setViewApp] = useState<ApplicationExtended | null>(null);
  const [detailTab, setDetailTab] = useState('details');
  const [showNewForm, setShowNewForm] = useState(false);

  // Table filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStage, setFilterStage] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // New application form
  const [formName, setFormName] = useState('');
  const [formClass, setFormClass] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formParent, setFormParent] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPrevSchool, setFormPrevSchool] = useState('');
  const [formDocs, setFormDocs] = useState({
    birth: false,
    transfer: false,
    aadhaar: false,
    report: false,
    photo: false,
    address: false,
  });

  const resetForm = () => {
    setFormName('');
    setFormClass('');
    setFormDob('');
    setFormParent('');
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setFormPrevSchool('');
    setFormDocs({
      birth: false,
      transfer: false,
      aadhaar: false,
      report: false,
      photo: false,
      address: false,
    });
  };

  const handleSubmitApplication = () => {
    if (!formName.trim() || !formParent.trim()) {
      toast.error('Student name and parent name are required.');
      return;
    }
    const docMap: [keyof typeof formDocs, string][] = [
      ['birth', 'Birth Certificate'],
      ['transfer', 'Transfer Certificate'],
      ['aadhaar', 'Aadhaar Card'],
      ['report', 'Report Card'],
      ['photo', 'Passport Photos'],
      ['address', 'Address Proof'],
    ];
    addApplication({
      studentName: formName.trim(),
      class: formClass ? `Class ${formClass}` : 'Class 1',
      parentName: formParent.trim(),
      parentPhone: formPhone.trim(),
      parentEmail: formEmail.trim(),
      dob: formDob || todayISO(),
      gender: 'Male',
      previousSchool: formPrevSchool.trim() || 'N/A',
      stage: 'Application',
      appliedDate: todayISO(),
      source: 'Walk-in',
      documents: docMap.map(([key, name]) => ({ name, submitted: formDocs[key] })),
    });
    toast.success(`Application submitted for ${formName.trim()}`);
    setShowNewForm(false);
    resetForm();
  };

  // Filtered applications for table view
  const filteredApps = applications.filter((app) => {
    const matchSearch =
      searchQuery === '' ||
      app.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.parentName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchClass = filterClass === 'all' || app.class === filterClass;
    const matchStage = filterStage === 'all' || app.stage === filterStage;
    return matchSearch && matchClass && matchStage;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === filteredApps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApps.map((a) => a.id));
    }
  };

  // Seat data for chart (first 8)
  const seatChartData = seats.slice(0, 8).map((s) => ({
    class: s.class,
    filled: s.filled,
    available: s.available,
  }));

  // Unique classes for filter
  const uniqueClasses = [...new Set(applications.map((a) => a.class))].sort();

  const totalApps = applications.length;
  const approvedCount = applications.filter((a) => a.stage === 'Approved' || a.stage === 'Enrolled').length;
  const enrolledCount = applications.filter((a) => a.stage === 'Enrolled').length;
  const pendingCount = applications.filter(
    (a) => a.stage !== 'Approved' && a.stage !== 'Enrolled'
  ).length;
  const conversion = totalApps ? Math.round((enrolledCount / totalApps) * 1000) / 10 : 0;

  function nextStage(stage: AdmissionStage): AdmissionStage | null {
    const i = ADMISSION_STAGES.indexOf(stage);
    if (i < 0 || i >= ADMISSION_STAGES.length - 1) return null;
    return ADMISSION_STAGES[i + 1];
  }

  function parseClassNum(cls: string): number {
    const digits = parseInt(cls.replace(/\D/g, ''), 10);
    if (!Number.isNaN(digits) && digits >= 1 && digits <= 12) return digits;
    return 1;
  }

  // Lookup helper for detail modal
  const getTimeline = (appNo: string) => statusLookup[appNo]?.timeline ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admissions Management
          </h1>
          <p className="text-muted-foreground">Session 2026-27</p>
        </div>
        <Button onClick={() => setShowNewForm(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          New Application
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <StatCard
          title="Total Applications"
          value={totalApps}
          change="Session 2026-27"
          icon={FileText}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          change={totalApps ? `${Math.round((approvedCount / totalApps) * 1000) / 10}% approved` : '0% approved'}
          changeType="positive"
          icon={CheckCircle}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="Enrolled"
          value={enrolledCount}
          change={approvedCount ? `${Math.round((enrolledCount / Math.max(approvedCount, 1)) * 1000) / 10}% of approved` : '0% of approved'}
          changeType="positive"
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
        />
        <StatCard
          title="Pending"
          value={pendingCount}
          change="Awaiting review"
          icon={Clock}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-100"
        />
        <StatCard
          title="Rejected"
          value={0}
          change="No reject stage"
          changeType="negative"
          icon={XCircle}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
        <StatCard
          title="Conversion Rate"
          value={`${conversion}%`}
          change="Inquiry to Enrolled"
          icon={TrendingUp}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-100"
        />
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="pipeline" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="table">Table View</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* ─── Tab 1: Pipeline (Kanban) ─────────────────────────────────── */}
        <TabsContent value="pipeline">
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4" style={{ minWidth: '1260px' }}>
              {ADMISSION_STAGES.map((stage) => {
                const stageApps = applications.filter(
                  (a) => a.stage === stage
                );
                return (
                  <div key={stage} className="min-w-[180px] flex-1">
                    <div
                      className={`${stageHeaderColors[stage]} mb-3 flex items-center justify-between rounded-t-lg px-3 py-2`}
                    >
                      <span className="text-xs font-semibold text-white">
                        {stage}
                      </span>
                      <Badge
                        variant="secondary"
                        className="bg-white/20 text-white hover:bg-white/20"
                      >
                        {stageApps.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {stageApps.map((app) => (
                        <Card key={app.id} className="p-3">
                          <p className="text-sm font-medium">
                            {app.studentName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {app.class}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {app.parentName}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {new Date(app.appliedDate).toLocaleDateString(
                              'en-IN',
                              {
                                day: '2-digit',
                                month: 'short',
                              }
                            )}
                          </p>
                          <Badge
                            className={`mt-1.5 text-[10px] ${stageColors[stage]} hover:${stageColors[stage]}`}
                          >
                            {stage}
                          </Badge>
                          <div className="mt-2 flex gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => {
                                setViewApp(app);
                                setDetailTab('details');
                              }}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => {
                                const next = nextStage(stage);
                                if (!next) {
                                  toast.info(`${app.studentName} is already at the final stage.`);
                                  return;
                                }
                                setStage(app.id, next);
                                toast.success(`Moved ${app.studentName} to ${next}`);
                              }}
                            >
                              Move
                              <ArrowRight className="ml-1 h-3 w-3" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                      {stageApps.length === 0 && (
                        <p className="py-4 text-center text-xs text-muted-foreground">
                          No applications
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* ─── Tab 2: Table View ────────────────────────────────────────── */}
        <TabsContent value="table">
          <Card>
            <CardContent className="p-4 space-y-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, app no, parent..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select
                  value={filterClass}
                  onValueChange={(v) => v && setFilterClass(v)}
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {uniqueClasses.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={filterStage}
                  onValueChange={(v) => v && setFilterStage(v)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Stages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stages</SelectItem>
                    {ADMISSION_STAGES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    downloadCsv(
                      'applications.csv',
                      filteredApps.map((a) => ({
                        applicationNo: a.applicationNo,
                        studentName: a.studentName,
                        class: a.class,
                        parentName: a.parentName,
                        parentPhone: a.parentPhone,
                        parentEmail: a.parentEmail,
                        stage: a.stage,
                        appliedDate: a.appliedDate,
                        source: a.source,
                      }))
                    );
                    toast.success('Downloaded applications');
                  }}
                >
                  <Download className="mr-1 h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.print();
                    toast.success('Print dialog opened');
                  }}
                >
                  <Printer className="mr-1 h-4 w-4" />
                  Print
                </Button>
              </div>

              {/* Bulk Action Bar */}
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-950">
                  <span className="text-sm font-medium">
                    {selectedIds.length} selected
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 border-green-200"
                    onClick={() => {
                      selectedIds.forEach((id) => setStage(id, 'Approved'));
                      toast.success(`Approved ${selectedIds.length} applications`);
                      setSelectedIds([]);
                    }}
                  >
                    Approve Selected
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200"
                    onClick={() => {
                      toast.info('Rejection is not an admission stage. Move applications instead.');
                    }}
                  >
                    Reject Selected
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const selected = applications.filter((a) => selectedIds.includes(a.id));
                      selected.forEach((app) => {
                        sendMessage({
                          to: app.parentName,
                          recipient: app.parentName,
                          recipientCount: 1,
                          subject: `Admission update — ${app.applicationNo}`,
                          body: `Update for ${app.studentName}: current stage is ${app.stage}.`,
                          channel: 'SMS',
                          senderRole: 'admin',
                        });
                      });
                      toast.success(`SMS sent to ${selected.length} parents`);
                    }}
                  >
                    <Send className="mr-1 h-3.5 w-3.5" />
                    Send SMS
                  </Button>
                </div>
              )}

              {/* Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300"
                          checked={
                            selectedIds.length === filteredApps.length &&
                            filteredApps.length > 0
                          }
                          onChange={toggleAll}
                        />
                      </TableHead>
                      <TableHead>App No</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Parent</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-center">Stage</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApps.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={selectedIds.includes(app.id)}
                            onChange={() => toggleSelect(app.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                            {app.applicationNo}
                          </code>
                        </TableCell>
                        <TableCell className="font-medium">
                          {app.studentName}
                        </TableCell>
                        <TableCell>{app.class}</TableCell>
                        <TableCell>{app.parentName}</TableCell>
                        <TableCell>
                          {new Date(app.appliedDate).toLocaleDateString(
                            'en-IN',
                            { day: '2-digit', month: 'short', year: 'numeric' }
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {getStageBadge(app.stage)}
                        </TableCell>
                        <TableCell className="text-xs">
                          {app.source}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1.5 justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setViewApp(app);
                                setDetailTab('details');
                              }}
                            >
                              <Eye className="mr-1 h-3.5 w-3.5" />
                              View
                            </Button>
                            {app.stage !== 'Approved' &&
                              app.stage !== 'Enrolled' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 border-green-200 hover:bg-green-50"
                                  onClick={() => {
                                    setStage(app.id, 'Approved');
                                    toast.success(`Approved ${app.studentName}`);
                                  }}
                                >
                                  <Check className="mr-1 h-3.5 w-3.5" />
                                  Approve
                                </Button>
                              )}
                            {app.stage !== 'Approved' &&
                              app.stage !== 'Enrolled' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 border-red-200 hover:bg-red-50"
                                  onClick={() => toast.info('Rejection is not an admission stage.')}
                                >
                                  <X className="mr-1 h-3.5 w-3.5" />
                                  Reject
                                </Button>
                              )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredApps.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8">
                          <p className="text-sm text-muted-foreground">
                            No applications match the current filters.
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Tab 3: Analytics ─────────────────────────────────────────── */}
        <TabsContent value="analytics">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Admission Funnel */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Admission Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={funnelData}
                    layout="vertical"
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="stage" type="category" width={110} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => [`${value}`, 'Count']} />
                    <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Class-wise Seats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Class-wise Seat Availability
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={seatChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="class" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="filled" fill="#3B82F6" name="Filled" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="available" fill="#10B981" name="Available" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Source Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Source Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={sourceData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={false}
                    >
                      {sourceData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Monthly Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Monthly Application Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => [`${value}`, 'Applications']}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="applications"
                      stroke="#8B5CF6"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      name="Applications"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ─── Application Detail Modal ──────────────────────────────────── */}
      <Dialog
        open={!!viewApp}
        onOpenChange={(open) => !open && setViewApp(null)}
      >
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Application Details - {viewApp?.applicationNo}
            </DialogTitle>
            <DialogDescription>
              {viewApp?.studentName} | {viewApp?.class}
            </DialogDescription>
          </DialogHeader>

          {viewApp && (
            <>
              {/* Sub-tabs */}
              <div className="flex gap-1 border-b">
                {(
                  ['details', 'documents', 'communication', 'timeline'] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    className={`px-3 py-2 text-sm font-medium capitalize ${
                      detailTab === tab
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                    onClick={() => setDetailTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="py-2 space-y-4">
                {/* Details Sub-tab */}
                {detailTab === 'details' && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Stage</span>
                      {getStageBadge(viewApp.stage)}
                    </div>

                    <div className="rounded-lg border p-3 space-y-2">
                      <h4 className="text-sm font-semibold">
                        Student Information
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Name:</span>{' '}
                          {viewApp.studentName}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Class:</span>{' '}
                          {viewApp.class}
                        </div>
                        <div>
                          <span className="text-muted-foreground">DOB:</span>{' '}
                          {new Date(viewApp.dob).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                        <div>
                          <span className="text-muted-foreground">
                            Gender:
                          </span>{' '}
                          {viewApp.gender}
                        </div>
                        <div>
                          <span className="text-muted-foreground">
                            Applied:
                          </span>{' '}
                          {new Date(viewApp.appliedDate).toLocaleDateString(
                            'en-IN',
                            { day: '2-digit', month: 'short', year: 'numeric' }
                          )}
                        </div>
                        <div>
                          <span className="text-muted-foreground">
                            Source:
                          </span>{' '}
                          {viewApp.source}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border p-3 space-y-2">
                      <h4 className="text-sm font-semibold">
                        Parent / Guardian Information
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Name:</span>{' '}
                          {viewApp.parentName}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Phone:</span>{' '}
                          {viewApp.parentPhone}
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Email:</span>{' '}
                          {viewApp.parentEmail}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border p-3 space-y-2">
                      <h4 className="text-sm font-semibold">Previous School</h4>
                      <p className="text-sm">{viewApp.previousSchool}</p>
                    </div>

                    {viewApp.entranceTestScore && (
                      <div className="rounded-lg border p-3 space-y-2">
                        <h4 className="text-sm font-semibold">
                          Entrance Test Score
                        </h4>
                        <p className="text-sm">
                          {viewApp.entranceTestScore}/100
                        </p>
                      </div>
                    )}
                    {viewApp.interviewRemarks && (
                      <div className="rounded-lg border p-3 space-y-2">
                        <h4 className="text-sm font-semibold">
                          Interview Remarks
                        </h4>
                        <p className="text-sm">{viewApp.interviewRemarks}</p>
                      </div>
                    )}
                  </>
                )}

                {/* Documents Sub-tab */}
                {detailTab === 'documents' && (
                  <div className="space-y-2">
                    {viewApp.documents.length === 0 ? (
                      <p className="py-4 text-center text-sm text-muted-foreground">
                        No documents submitted yet.
                      </p>
                    ) : (
                      viewApp.documents.map((doc) => (
                        <div
                          key={doc.name}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div className="flex items-center gap-2">
                            {doc.submitted ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-amber-500" />
                            )}
                            <span className="text-sm">{doc.name}</span>
                            <Badge
                              variant={
                                doc.submitted ? 'secondary' : 'destructive'
                              }
                              className="text-[10px]"
                            >
                              {doc.submitted ? 'Submitted' : 'Pending'}
                            </Badge>
                          </div>
                          <div className="flex gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              disabled={!doc.submitted}
                              onClick={() => toast.success(`${doc.name} recorded as submitted on the application checklist.`)}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              disabled={!doc.submitted}
                              onClick={() => toast.info(`No file attached for ${doc.name}.`)}
                            >
                              <Download className="mr-1 h-3 w-3" />
                              Download
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Communication Sub-tab */}
                {detailTab === 'communication' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      {sampleMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">
                              {msg.from}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {msg.date}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {msg.message}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border p-3 space-y-3">
                      <h4 className="text-sm font-semibold">
                        Send Message
                      </h4>
                      <Textarea
                        placeholder="Type your message..."
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            sendMessage({
                              to: viewApp.parentName,
                              recipient: viewApp.parentName,
                              recipientCount: 1,
                              subject: `Admission update — ${viewApp.applicationNo}`,
                              body: `Update for ${viewApp.studentName} (${viewApp.applicationNo}).`,
                              channel: 'SMS',
                              senderRole: 'admin',
                            });
                            toast.success(`SMS sent to ${viewApp.parentPhone}`);
                          }}
                        >
                          <MessageSquare className="mr-1 h-3.5 w-3.5" />
                          Send SMS
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            sendMessage({
                              to: viewApp.parentEmail,
                              recipient: viewApp.parentName,
                              recipientCount: 1,
                              subject: `Admission update — ${viewApp.applicationNo}`,
                              body: `Update for ${viewApp.studentName} (${viewApp.applicationNo}).`,
                              channel: 'Email',
                              senderRole: 'admin',
                            });
                            toast.success(`Email sent to ${viewApp.parentEmail}`);
                          }}
                        >
                          <Mail className="mr-1 h-3.5 w-3.5" />
                          Send Email
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline Sub-tab */}
                {detailTab === 'timeline' && (
                  <div className="space-y-0">
                    {getTimeline(viewApp.applicationNo).length === 0 ? (
                      <p className="py-4 text-center text-sm text-muted-foreground">
                        No timeline data available.
                      </p>
                    ) : (
                      getTimeline(viewApp.applicationNo).map(
                        (entry, idx, arr) => (
                          <div key={idx} className="flex gap-3">
                            {/* Vertical line + dot */}
                            <div className="flex flex-col items-center">
                              <div
                                className={`h-3 w-3 rounded-full border-2 ${
                                  entry.status === 'completed'
                                    ? 'border-green-500 bg-green-500'
                                    : entry.status === 'current'
                                    ? 'border-blue-500 bg-blue-500'
                                    : 'border-gray-300 bg-white'
                                }`}
                              />
                              {idx < arr.length - 1 && (
                                <div className="w-0.5 flex-1 bg-gray-200" />
                              )}
                            </div>
                            {/* Content */}
                            <div className="pb-4">
                              <p className="text-sm font-medium">
                                {entry.stage}
                              </p>
                              {entry.date && (
                                <p className="text-xs text-muted-foreground">
                                  {new Date(entry.date).toLocaleDateString(
                                    'en-IN',
                                    {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    }
                                  )}
                                </p>
                              )}
                              {entry.note && (
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {entry.note}
                                </p>
                              )}
                            </div>
                          </div>
                        )
                      )
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <DialogFooter className="flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (!viewApp) return;
                downloadCsv(`${viewApp.applicationNo}-admission-letter.csv`, [
                  {
                    applicationNo: viewApp.applicationNo,
                    studentName: viewApp.studentName,
                    class: viewApp.class,
                    parentName: viewApp.parentName,
                    stage: viewApp.stage,
                    date: todayISO(),
                  },
                ]);
                toast.success('Admission letter downloaded');
              }}
            >
              <FileText className="mr-1 h-4 w-4" />
              Generate Admission Letter
            </Button>
            {viewApp?.stage === 'Approved' && (
              <Button
                onClick={() => {
                  if (!viewApp) return;
                  const classNum = parseClassNum(viewApp.class);
                  const section = 'A';
                  const rolls = students
                    .filter((s) => s.class === classNum && s.section === section)
                    .map((s) => s.rollNo);
                  const rollNo = (rolls.length ? Math.max(...rolls) : 0) + 1;
                  addStudent({
                    name: viewApp.studentName,
                    fatherName: viewApp.parentName,
                    motherName: viewApp.parentName,
                    class: classNum,
                    section,
                    rollNo,
                    gender: viewApp.gender === 'Female' ? 'Female' : 'Male',
                    dob: viewApp.dob,
                    bloodGroup: 'O+',
                    category: 'General',
                    religion: 'Hindu',
                    phone: viewApp.parentPhone.replace(/\D/g, '').slice(-10),
                    email: viewApp.parentEmail,
                    address: '',
                    admissionDate: todayISO(),
                    aadhaarRef: 'XXXX-XXXX-0000',
                    photo: '/images/students/student-1.jpg',
                    status: 'active',
                    familyId: null,
                    siblingOrder: 1,
                  });
                  setStage(viewApp.id, 'Enrolled');
                  toast.success(`Created student record for ${viewApp.studentName}`);
                  setViewApp(null);
                }}
              >
                <UserPlus className="mr-1 h-4 w-4" />
                Create Student Record
              </Button>
            )}
            <Button variant="outline" onClick={() => setViewApp(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── New Application Form Dialog ───────────────────────────────── */}
      <Dialog
        open={showNewForm}
        onOpenChange={(open) => {
          if (!open) {
            setShowNewForm(false);
            resetForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Admission Application</DialogTitle>
            <DialogDescription>
              Fill in the student details to create a new application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="app-name">Student Name</Label>
                <Input
                  id="app-name"
                  placeholder="Full name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Class Applied</Label>
                <Select
                  value={formClass}
                  onValueChange={(v) => v && setFormClass(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        Class {i + 1}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-dob">Date of Birth</Label>
              <Input
                id="app-dob"
                type="date"
                value={formDob}
                onChange={(e) => setFormDob(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="app-parent">Parent / Guardian Name</Label>
                <Input
                  id="app-parent"
                  placeholder="Parent name"
                  value={formParent}
                  onChange={(e) => setFormParent(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="app-phone">Phone Number</Label>
                <Input
                  id="app-phone"
                  placeholder="10-digit mobile"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-email">Email Address</Label>
              <Input
                id="app-email"
                type="email"
                placeholder="parent@email.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-address">Address</Label>
              <Input
                id="app-address"
                placeholder="Full address"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="app-prev-school">Previous School</Label>
              <Input
                id="app-prev-school"
                placeholder="School name or N/A"
                value={formPrevSchool}
                onChange={(e) => setFormPrevSchool(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Documents Checklist</Label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['birth', 'Birth Certificate'],
                    ['transfer', 'Transfer Certificate'],
                    ['aadhaar', 'Aadhaar Card'],
                    ['report', 'Report Card'],
                    ['photo', 'Passport Photo'],
                    ['address', 'Address Proof'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="rounded border-gray-300"
                      checked={formDocs[key]}
                      onChange={(e) =>
                        setFormDocs((prev) => ({
                          ...prev,
                          [key]: e.target.checked,
                        }))
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowNewForm(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitApplication}>
              Submit Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
