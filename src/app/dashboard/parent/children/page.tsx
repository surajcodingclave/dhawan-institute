'use client';

import { useMemo, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useExamsStore } from '@/lib/stores/exams-store';
import { familyFeeSummary, formatINR } from '@/lib/selectors';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import {
  getSiblingOrderLabel,
  getSiblingDiscountPercent,
} from '@/data/families';
import { CURRENT_BILLING_MONTH, CURRENT_DUE_DATE } from '@/data/fees';
import {
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  CalendarCheck,
  Award,
  BookOpen,
  Gift,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Receipt,
  Users,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Student } from '@/data/students';
import type { FeeRecord } from '@/data/fees';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatDueDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function feeStatusBadge(status: FeeRecord['status']) {
  if (status === 'Paid') {
    return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Paid</Badge>;
  }
  if (status === 'Partial') {
    return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Partial</Badge>;
  }
  return <Badge variant="destructive">Due</Badge>;
}

const AVATAR_TONES = [
  'from-blue-600 to-blue-800',
  'from-teal-600 to-teal-800',
  'from-slate-600 to-slate-800',
];

export default function ParentChildrenPage() {
  const router = useRouter();
  const { family, children } = useCurrentFamily();
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const collectFee = useFeesStore((s) => s.collectFee);
  const collectFamilyFees = useFeesStore((s) => s.collectFamilyFees);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const results = useExamsStore((s) => s.results);
  const feeSummary = family ? familyFeeSummary(family, children, feeRecords) : null;
  const [selectedId, setSelectedId] = useState(children[0]?.id ?? '');

  const child = children.find((c) => c.id === selectedId) ?? children[0];
  const childIndex = Math.max(0, children.findIndex((c) => c.id === child?.id));

  const childFees = useMemo(() => {
    return children.map((c) => ({
      student: c,
      fee: feeRecords.find((r) => r.studentId === c.id) ?? null,
    }));
  }, [children, feeRecords]);

  if (!family || !child || !feeSummary) {
    return <p className="text-muted-foreground">No children linked to this parent account.</p>;
  }

  const attendance = studentAttendance.find((a) => a.studentId === child.id);
  const latestResult = results.find((r) => r.studentId === child.id);
  const fee = feeRecords.find((r) => r.studentId === child.id);
  const billingMonth = fee?.billingMonth ?? CURRENT_BILLING_MONTH;
  const dueDate = fee?.dueDate ?? CURRENT_DUE_DATE;
  const familyDue = feeSummary.due;
  const familyPaidPct =
    feeSummary.netAmount > 0
      ? Math.round((feeSummary.paid / feeSummary.netAmount) * 1000) / 10
      : 100;

  const payOne = (student: Student, record: FeeRecord | null) => {
    if (!record || record.due <= 0) {
      if (record) {
        downloadCsv(`${student.name.replace(/\s+/g, '-')}-receipt.csv`, [{
          Student: student.name,
          Month: billingMonth,
          Amount: record.amount,
          Paid: record.paid,
          Receipt: record.receiptNo ?? '',
          Date: record.paymentDate ?? '',
        }]);
        toast.success('Receipt downloaded');
      }
      return;
    }
    collectFee(record.id, record.due, 'Online');
    toast.success(`Paid ${formatINR(record.due)} for ${student.name}`);
  };

  const payAll = () => {
    if (!family || !feeSummary) return;
    if (familyDue <= 0) {
      downloadCsv(`family-${family.familyCode}-statement.csv`, feeSummary.records.map((r) => ({
        Student: r.studentName,
        Amount: r.amount,
        Paid: r.paid,
        Due: r.due,
        Status: r.status,
        Receipt: r.receiptNo ?? '',
      })));
      toast.success('Family statement downloaded');
      return;
    }
    const dueKids = childFees.filter((x) => (x.fee?.due ?? 0) > 0);
    collectFamilyFees(
      family.id,
      family.primaryContact,
      dueKids.map((x) => x.fee!.id),
      familyDue,
      'Online',
      'Parent portal — all siblings'
    );
    toast.success(`Paid ${formatINR(familyDue)} for ${dueKids.length} children`);
  };

  return (
    <div className="space-y-6">
      {/* Family hero */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-lg">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400/40 via-transparent to-transparent" />
        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/15 text-white hover:bg-white/20 border-0">
                  {family.familyCode}
                </Badge>
                <Badge className="bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20 border-0">
                  <Users className="h-3 w-3 mr-1" />
                  {children.length} children linked
                </Badge>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My Children</h1>
                <p className="text-blue-100/80 mt-1 max-w-xl">
                  {family.primaryContact} · Delhi Public Academy · Session 2025-26
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-blue-100/90">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {billingMonth} fees
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Gift className="h-4 w-4 text-emerald-300" />
                  Sibling savings {formatINR(feeSummary.totalDiscount)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/10 p-4 min-w-[240px]">
              <p className="text-xs text-blue-100/70 uppercase tracking-wide">Family monthly fee</p>
              <p className="text-2xl font-bold mt-1">{formatINR(feeSummary.netAmount)}</p>
              <Progress value={familyPaidPct} className="h-2 mt-3 bg-white/20" />
              <div className="flex items-center justify-between mt-2 text-xs text-blue-100/80">
                <span>{familyPaidPct}% paid</span>
                <span>
                  {familyDue > 0 ? (
                    <span className="text-amber-200 font-medium">Due {formatINR(familyDue)}</span>
                  ) : (
                    <span className="text-emerald-300 font-medium">All clear</span>
                  )}
                </span>
              </div>
              <Button
                className="w-full mt-4 bg-white text-slate-900 hover:bg-blue-50"
                onClick={payAll}
              >
                {familyDue > 0 ? (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay All — {formatINR(familyDue)}
                  </>
                ) : (
                  <>
                    <Receipt className="mr-2 h-4 w-4" />
                    View Family Receipt
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Children cards — select + pay one-by-one */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Children &amp; monthly fees
          </h2>
          <Link
            href="/dashboard/parent/fees"
            className="text-sm text-blue-700 hover:underline inline-flex items-center"
          >
            Full fee statement
            <ChevronRight className="h-4 w-4 ml-0.5" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {childFees.map(({ student, fee: childFee }, idx) => {
            const active = student.id === child.id;
            const due = childFee?.due ?? 0;
            return (
              <Card
                key={student.id}
                className={cn(
                  'overflow-hidden transition-all cursor-pointer border-2',
                  active
                    ? 'border-blue-600 shadow-md shadow-blue-600/10'
                    : 'border-transparent hover:border-blue-200 hover:shadow-sm'
                )}
                onClick={() => setSelectedId(student.id)}
              >
                <CardContent className="p-0">
                  <div className={cn('h-1.5 bg-gradient-to-r', AVATAR_TONES[idx % AVATAR_TONES.length])} />
                  <div className="p-4 space-y-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          'h-12 w-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center text-lg font-bold shrink-0',
                          AVATAR_TONES[idx % AVATAR_TONES.length]
                        )}
                      >
                        {student.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Class {student.class}-{student.section} · Roll {student.rollNo}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          <Badge variant="secondary" className="text-[10px] font-normal">
                            {getSiblingOrderLabel(student.siblingOrder)}
                          </Badge>
                          {student.siblingOrder > 1 && (
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 text-[10px]">
                              −{getSiblingDiscountPercent(student.siblingOrder)}% tuition
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 border p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{billingMonth}</span>
                        {childFee && feeStatusBadge(childFee.status)}
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-lg font-bold">
                            {formatINR(childFee?.amount ?? 0)}
                          </p>
                          {childFee && childFee.discountAmount > 0 && (
                            <p className="text-[11px] text-emerald-600">
                              Saved {formatINR(childFee.discountAmount)}
                            </p>
                          )}
                        </div>
                        {due > 0 && (
                          <p className="text-xs font-medium text-red-600">
                            Due {formatINR(due)}
                          </p>
                        )}
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      variant={due > 0 ? 'default' : 'outline'}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        payOne(student, childFee);
                      }}
                    >
                      {due > 0 ? (
                        <>
                          <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                          Pay {formatINR(due)}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                          Paid · Receipt
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Selected child profile */}
      <Card className="overflow-hidden">
        <div
          className={cn(
            'bg-gradient-to-r px-6 py-5 text-white',
            AVATAR_TONES[childIndex % AVATAR_TONES.length]
          )}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-3xl font-bold border border-white/30 shrink-0">
              {child.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold">{child.name}</h2>
              <p className="text-white/80 text-sm">
                {child.id} · Class {child.class}-{child.section} · Roll No. {child.rollNo}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/25">
                  {getSiblingOrderLabel(child.siblingOrder)}
                </Badge>
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/25">
                  {child.gender}
                </Badge>
                <Badge className="bg-emerald-400/30 text-white border-0 hover:bg-emerald-400/30">
                  Active
                </Badge>
              </div>
            </div>
            {fee && (
              <div className="rounded-xl bg-white/15 border border-white/20 px-4 py-3 sm:text-right">
                <p className="text-xs text-white/70">This month</p>
                <p className="text-xl font-bold">{formatINR(fee.amount)}</p>
                <div className="mt-1">{feeStatusBadge(fee.status)}</div>
              </div>
            )}
          </div>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Quick actions for selected child */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              className="flex-1"
              disabled={!fee || fee.due <= 0}
              onClick={() => payOne(child, fee ?? null)}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              {fee && fee.due > 0
                ? `Pay for ${child.name.split(' ')[0]} — ${formatINR(fee.due)}`
                : `${child.name.split(' ')[0]} is paid up`}
            </Button>
            <Button className="flex-1" variant="outline" onClick={payAll}>
              <Users className="mr-2 h-4 w-4" />
              {familyDue > 0 ? `Pay all siblings — ${formatINR(familyDue)}` : 'Family receipt'}
            </Button>
            <Button variant="outline" onClick={() => router.push('/dashboard/parent/fees')}>
              Fee details
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                Personal details
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 rounded-xl border p-4">
                <InfoItem label="Date of Birth" value={formatDate(child.dob)} />
                <InfoItem label="Blood Group" value={child.bloodGroup} />
                <InfoItem label="Category" value={child.category} />
                <InfoItem label="Religion" value={child.religion} />
                <InfoItem label="Aadhaar Ref." value={child.aadhaarRef} />
                <InfoItem label="Admission" value={formatDate(child.admissionDate)} />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Award className="h-4 w-4 text-blue-600" />
                Academic snapshot
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <MetricTile
                  icon={CalendarCheck}
                  label="Attendance"
                  value={`${attendance?.percentage ?? '—'}%`}
                  tone="text-emerald-600"
                  bg="bg-emerald-50"
                />
                <MetricTile
                  icon={Award}
                  label="Last Exam"
                  value={`${latestResult?.percentage ?? '—'}%`}
                  tone="text-blue-600"
                  bg="bg-blue-50"
                />
                <MetricTile
                  icon={GraduationCap}
                  label="Class Rank"
                  value={latestResult ? `#${latestResult.rank}` : '—'}
                  tone="text-slate-700"
                  bg="bg-slate-50"
                />
                <MetricTile
                  icon={BookOpen}
                  label="Grade"
                  value={latestResult?.grade ?? '—'}
                  tone="text-amber-700"
                  bg="bg-amber-50"
                />
              </div>
            </div>
          </div>

          {fee && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-blue-950">
                    Monthly fee · {billingMonth}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Due by {formatDueDate(dueDate)}
                    {fee.discountAmount > 0 &&
                      ` · Sibling concession −${formatINR(fee.discountAmount)} on tuition`}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Net payable</p>
                    <p className="text-lg font-bold">{formatINR(fee.amount)}</p>
                  </div>
                  {fee.due > 0 ? (
                    <Button size="sm" onClick={() => payOne(child, fee)}>
                      <IndianRupee className="mr-1 h-3.5 w-3.5" />
                      Pay now
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-emerald-700 text-sm font-medium">
                      <CheckCircle2 className="h-4 w-4" />
                      Settled
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <Separator />

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold mb-3">Family contact</h3>
              <div className="rounded-xl border p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <InfoItem label="Father" value={family.fatherName} />
                  <InfoItem label="Mother" value={family.motherName} />
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{family.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{family.email}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{family.address}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Class teacher</h3>
              <div className="rounded-xl border p-4 flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center text-xl font-bold shrink-0">
                  D
                </div>
                <div>
                  <p className="font-semibold">Shri Devendra Nath Mishra</p>
                  <p className="text-sm text-muted-foreground">
                    Class Teacher — {child.class}-{child.section}
                  </p>
                  <p className="text-sm text-muted-foreground">Subject: English</p>
                </div>
              </div>
              {fee && fee.due > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Fee pending for {child.name.split(' ')[0]}. You can pay for this child only, or
                    settle all siblings together from the header.
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Payment options</CardTitle>
          <CardDescription>
            Pay for one child or clear the entire family bill in a single transaction
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => payOne(child, fee ?? null)}
              className="rounded-xl border p-4 text-left hover:border-blue-300 hover:bg-blue-50/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">Pay for {child.name.split(' ')[0]} only</p>
                  <p className="text-xs text-muted-foreground">
                    {fee && fee.due > 0
                      ? `${formatINR(fee.due)} due for ${billingMonth}`
                      : 'Already paid — view receipt'}
                  </p>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={payAll}
              className="rounded-xl border p-4 text-left hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">Pay for all children</p>
                  <p className="text-xs text-muted-foreground">
                    {familyDue > 0
                      ? `Combined ${formatINR(familyDue)} · ${children.length} siblings`
                      : `All ${children.length} children settled for ${billingMonth}`}
                  </p>
                </div>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  tone,
  bg,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: string;
  bg: string;
}) {
  return (
    <div className={cn('rounded-xl border p-3', bg)}>
      <Icon className={cn('h-4 w-4 mb-2', tone)} />
      <p className={cn('text-xl font-bold', tone)}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
