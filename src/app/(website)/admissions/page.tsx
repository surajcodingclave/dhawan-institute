'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Zap,
  GraduationCap,
  Calendar,
  Users,
  FileText,
  CheckCircle2,
  Circle,
  Clock,
  Search,
  ArrowDown,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  TrendingUp,
  Award,
  Shield,
  BookOpen,
  School,
  PenLine,
  UserCheck,
  CreditCard,
  Upload,
  ClipboardCheck,
  Target,
  Star,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import {
  requiredDocuments,
  admissionTimeline,
  admissionFees,
  ADMISSION_STAGES,
  type ApplicationExtended,
  type StatusLookup,
} from '@/data/admissions';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAdmissionsStore } from '@/lib/stores/admissions-store';

import { AdmissionFormWizard } from '@/components/admissions/admission-form-wizard';

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const eligibilityTabKeys = [
  'pre-primary',
  'primary',
  'middle',
  'secondary',
  'sr-secondary',
] as const;

const eligibilityTabLabels = [
  'Pre-Primary',
  'Primary',
  'Middle School',
  'Secondary',
  'Sr. Secondary',
];

const heroStats = [
  { label: 'Students', value: '1,500+', icon: Users },
  { label: 'Board Results', value: '98%', icon: Award },
  { label: 'Years Legacy', value: '25+', icon: Star },
  { label: 'Faculty', value: '120+', icon: GraduationCap },
];

const timelineGradients = [
  'from-blue-500 to-blue-700',
  'from-indigo-500 to-indigo-700',
  'from-purple-500 to-purple-700',
  'from-pink-500 to-pink-700',
  'from-rose-500 to-rose-700',
  'from-amber-500 to-amber-700',
];

const timelineIcons = [
  PenLine,
  CreditCard,
  Upload,
  ClipboardCheck,
  UserCheck,
  School,
];

const documentGradients = [
  'from-blue-500 to-cyan-500',
  'from-indigo-500 to-blue-500',
  'from-purple-500 to-indigo-500',
  'from-pink-500 to-purple-500',
  'from-rose-500 to-pink-500',
  'from-amber-500 to-rose-500',
  'from-emerald-500 to-teal-500',
  'from-cyan-500 to-blue-500',
];

function applicationToStatus(app: ApplicationExtended): StatusLookup {
  const idx = ADMISSION_STAGES.indexOf(app.stage);
  return {
    applicationNo: app.applicationNo,
    studentName: app.studentName,
    class: app.class,
    currentStage: app.stage,
    timeline: ADMISSION_STAGES.map((stage, i) => ({
      stage,
      date: i <= idx ? app.appliedDate : '',
      status: i < idx ? 'completed' : i === idx ? 'current' : 'pending',
      note: i === idx ? `Current stage: ${stage}` : undefined,
    })),
  };
}

// ─── Reusable: Eyebrow heading ─────────────────────────────────────────────
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
      {children}
    </p>
  );
}

// ─── Page Component ─────────────────────────────────────────────────────────

export default function AdmissionsPage() {
  const schoolName = useSettingsStore((s) => s.schoolName);
  const phone = useSettingsStore((s) => s.phone);
  const email = useSettingsStore((s) => s.email);
  const address = useSettingsStore((s) => s.address);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const eligibilityCriteria = useAdmissionsStore((s) => s.eligibility);
  const seatAvailability = useAdmissionsStore((s) => s.seats);
  const applications = useAdmissionsStore((s) => s.applications);
  const sampleAppNumbers = applications.slice(0, 5).map((a) => a.applicationNo);

  const [eligibilityTab, setEligibilityTab] = useState<string>(
    eligibilityTabKeys[0]
  );
  const [applicationNo, setApplicationNo] = useState('');
  const [searchedApp, setSearchedApp] = useState<StatusLookup | null>(null);
  const [foundStatus, setFoundStatus] = useState<
    'idle' | 'found' | 'not-found'
  >('idle');

  const handleStatusCheck = (value?: string) => {
    const trimmed = (value ?? applicationNo).trim();
    if (!trimmed) return;
    if (value !== undefined) setApplicationNo(value);
    const app = applications.find(
      (a) => a.applicationNo.toLowerCase() === trimmed.toLowerCase()
    );
    if (app) {
      setSearchedApp(applicationToStatus(app));
      setFoundStatus('found');
    } else {
      setSearchedApp(null);
      setFoundStatus('not-found');
    }
  };

  // Compute progress percent for searched app
  const stagePercent = searchedApp
    ? Math.round(
        (searchedApp.timeline.filter((t) => t.status === 'completed').length /
          searchedApp.timeline.length) *
          100
      )
    : 0;

  return (
    <div className="min-h-screen scroll-smooth bg-white">
      {/* ── Section 1: Hero Banner ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 pb-20 pt-20 text-white md:pb-28 md:pt-28">
        {/* Grid pattern overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Decorative blurs */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-[28rem] w-[28rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-purple-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-blue-100 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Session 2026-27 &mdash; Limited Seats
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
              Begin Your Journey
              <span className="mt-2 block bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300 bg-clip-text text-transparent">
                with {schoolName}
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100/80 md:text-xl">
              A 25-year tradition of academic excellence, character formation,
              and holistic learning. Join a community that nurtures every
              student to reach their full potential.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="group relative overflow-hidden bg-white px-8 text-blue-950 shadow-xl shadow-blue-900/40 hover:bg-blue-50"
                onClick={() =>
                  document
                    .getElementById('apply-form')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                <Sparkles className="mr-2 h-4 w-4 text-blue-600" />
                Apply Online
                <ArrowDown className="ml-2 h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border border-white/30 bg-white/10 px-8 !text-white backdrop-blur-md hover:bg-white/20"
                onClick={() =>
                  document
                    .getElementById('status-checker')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                <Search className="mr-2 h-4 w-4" />
                Check Status
              </Button>
            </div>
          </div>
        </div>

        {/* Inline stats bar - inside hero */}
        <div className="relative mx-auto mt-20 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl shadow-blue-950/40 backdrop-blur-xl md:grid-cols-4">
            {heroStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center justify-center gap-3 bg-gradient-to-br from-blue-950/60 to-slate-900/60 px-6 py-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/30 to-indigo-500/30 text-blue-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-xs text-blue-200/80">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section 2: Admission Process Timeline ──────────────────────── */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Your Path to Admission
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Six straightforward steps from application to enrollment, with
              support at every stage of the process.
            </p>
          </div>

          {/* Desktop: horizontal cards with connecting line */}
          <div className="relative mt-16 hidden md:block">
            <div
              aria-hidden
              className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent md:block"
            />
            <div className="relative grid gap-6 md:grid-cols-3 lg:grid-cols-6">
              {admissionTimeline.map((item, idx) => {
                const Icon = timelineIcons[idx % timelineIcons.length];
                const gradient =
                  timelineGradients[idx % timelineGradients.length];
                return (
                  <div
                    key={item.step}
                    className="group relative rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100"
                  >
                    <div className="absolute -top-3 right-3 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                      {item.step.toString().padStart(2, '0')}
                    </div>
                    <div
                      className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg transition-transform group-hover:scale-110`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile: vertical */}
          <div className="mt-12 space-y-6 md:hidden">
            {admissionTimeline.map((item, idx) => {
              const Icon = timelineIcons[idx % timelineIcons.length];
              const gradient =
                timelineGradients[idx % timelineGradients.length];
              return (
                <div key={item.step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {item.step < admissionTimeline.length && (
                      <div className="mt-2 h-full w-0.5 bg-gradient-to-b from-slate-300 to-transparent" />
                    )}
                  </div>
                  <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-blue-600">
                      Step {item.step.toString().padStart(2, '0')}
                    </div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section 3: Eligibility Criteria ────────────────────────────── */}
      <section className="bg-slate-50 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Who can apply</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Eligibility &amp; Requirements
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Find the right fit for your child. We accept students from
              Pre-Primary through Senior Secondary.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-5xl">
            <Tabs
              value={eligibilityTab}
              onValueChange={(v) => v && setEligibilityTab(v)}
            >
              <TabsList className="mx-auto mb-10 flex h-auto w-full flex-wrap justify-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
                {eligibilityTabKeys.map((key, idx) => (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="rounded-xl px-5 py-2.5 text-sm font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                  >
                    {eligibilityTabLabels[idx]}
                  </TabsTrigger>
                ))}
              </TabsList>

              {eligibilityCriteria.map((criteria, idx) => (
                <TabsContent
                  key={eligibilityTabKeys[idx]}
                  value={eligibilityTabKeys[idx]}
                >
                  <div className="overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 shadow-xl shadow-blue-100/40">
                    <div className="grid gap-8 p-8 md:grid-cols-2 md:p-12">
                      {/* Left: class info */}
                      <div className="flex flex-col justify-center">
                        <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-200">
                          <GraduationCap className="h-8 w-8" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 md:text-3xl">
                          {criteria.class}
                        </h3>
                        <div className="mt-6 space-y-4">
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                              <Calendar className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Age Range
                              </p>
                              <p className="text-base font-semibold text-slate-900">
                                {criteria.ageRange}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                              <BookOpen className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Academic Requirement
                              </p>
                              <p className="text-base font-semibold text-slate-900">
                                {criteria.academicReq}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                              <Target className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Entrance Test
                              </p>
                              {criteria.entranceTest ? (
                                <Badge className="mt-1 bg-purple-100 text-purple-800 hover:bg-purple-100">
                                  Required &mdash; Written Test
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="mt-1 border-emerald-300 text-emerald-700"
                                >
                                  Not Required
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: documents */}
                      <div className="rounded-2xl border border-white bg-white/70 p-6 backdrop-blur-sm md:p-8">
                        <div className="mb-4 flex items-center gap-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Documents Required
                          </h4>
                        </div>
                        <ul className="space-y-3">
                          {criteria.documents.map((doc) => (
                            <li
                              key={doc}
                              className="flex items-start gap-3 text-sm text-slate-700"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </div>
      </section>

      {/* ── Section 4: Seat Availability ───────────────────────────────── */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Availability</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Seats at a Glance
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Live seat availability across every class. Apply early &mdash;
              seats are filled on a first-come-first-served basis.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {seatAvailability.map((row) => {
              const fillPercent = (row.filled / row.totalSeats) * 100;
              const status =
                row.available === 0
                  ? {
                      label: 'Waitlist',
                      badge: 'bg-red-100 text-red-700',
                      bar: 'bg-red-500',
                    }
                  : row.available <= 5
                    ? {
                        label: 'Few Left',
                        badge: 'bg-amber-100 text-amber-700',
                        bar: 'bg-amber-500',
                      }
                    : {
                        label: 'Available',
                        badge: 'bg-emerald-100 text-emerald-700',
                        bar: 'bg-emerald-500',
                      };

              return (
                <div
                  key={row.class}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-bold text-slate-900">
                      {row.class}
                    </h3>
                    <Badge
                      className={`${status.badge} text-xs font-semibold hover:${status.badge}`}
                    >
                      {status.label}
                    </Badge>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-slate-900">
                      {row.available}
                    </span>
                    <span className="text-sm text-slate-500">seats left</span>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${status.bar} transition-all duration-500`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>{row.filled} filled</span>
                      <span>{row.totalSeats} total</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section 5: Fee Structure ───────────────────────────────────── */}
      <section className="bg-slate-50 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Investment</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Transparent Fee Structure
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Clear pricing with no hidden costs. Quality education that
              delivers exceptional value.
            </p>
          </div>

          {/* Highlight cards */}
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md">
                <PenLine className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Registration Fee
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatCurrency(admissionFees.registrationFee)}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                One-time, non-refundable
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-white to-indigo-50 p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md">
                <CreditCard className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Admission Fee
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatCurrency(admissionFees.admissionFee.nursery)}+
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Up to {formatCurrency(admissionFees.admissionFee.srSecondary)}{' '}
                by class
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50 p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-md">
                <Shield className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Caution Deposit
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatCurrency(admissionFees.cautionDeposit)}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Refundable on departure
              </p>
            </div>
          </div>

          {/* Fee table with gradient border */}
          <div className="mt-10 rounded-3xl bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-200 p-[1px] shadow-xl shadow-blue-100/50">
            <div className="overflow-hidden rounded-3xl bg-white">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Class-wise Annual Fees
                    </h3>
                    <p className="text-xs text-slate-500">
                      All amounts in Indian Rupees
                    </p>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                      <TableHead className="font-bold text-slate-700">
                        Class
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Tuition
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Transport
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Exam
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Sports
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Lab
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Total Annual
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {feeStructure.map((row, idx) => (
                      <TableRow
                        key={row.class}
                        className={`transition-colors hover:bg-blue-50/40 ${
                          idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                        }`}
                      >
                        <TableCell className="font-semibold text-slate-900">
                          Class {row.class}
                        </TableCell>
                        <TableCell className="text-right text-slate-700">
                          {formatCurrency(row.tuitionFee)}
                        </TableCell>
                        <TableCell className="text-right text-slate-700">
                          {formatCurrency(row.transportFee)}
                        </TableCell>
                        <TableCell className="text-right text-slate-700">
                          {formatCurrency(row.examFee)}
                        </TableCell>
                        <TableCell className="text-right text-slate-700">
                          {formatCurrency(row.sportsFee)}
                        </TableCell>
                        <TableCell className="text-right text-slate-700">
                          {row.labFee > 0
                            ? formatCurrency(row.labFee)
                            : '\u2014'}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 font-bold text-blue-700">
                            {formatCurrency(row.totalAnnual)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-center text-sm text-amber-800">
            <Zap className="mr-1.5 inline h-4 w-4" />
            Fee structure subject to revision. GST applicable where relevant.
            Sibling discounts: 15% tuition for 2nd child, 25% for 3rd+ (tuition only). Fees are monthly; combined family billing available.
          </div>
        </div>
      </section>

      {/* ── Section 6: Required Documents ──────────────────────────────── */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Paperwork</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Documents You&apos;ll Need
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Get these ready before you start your application to make the
              process smooth and quick.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requiredDocuments.map((doc, idx) => {
              const gradient =
                documentGradients[idx % documentGradients.length];
              return (
                <div
                  key={doc.id}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-md transition-transform group-hover:scale-110`}
                    >
                      <FileText className="h-5 w-5" />
                    </div>
                    {doc.mandatory ? (
                      <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                        Mandatory
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-slate-300 text-slate-600"
                      >
                        Optional
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {doc.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {doc.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-center text-sm text-blue-800">
            <Shield className="mr-1.5 inline h-4 w-4" />
            All documents must be submitted in original along with
            self-attested photocopies during verification.
          </div>
        </div>
      </section>

      {/* ── Section 7: Online Application Form ─────────────────────────── */}
      <section
        id="apply-form"
        className="relative overflow-hidden bg-slate-50 py-20 md:py-28"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 bottom-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Start now</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Online Application
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Complete your application in minutes. Save your progress, upload
              documents, and submit when you&apos;re ready.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl">
            <div className="rounded-3xl bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 p-[1px] shadow-2xl shadow-blue-200/50">
              <div className="rounded-3xl bg-white p-6 sm:p-10 md:p-12">
                <AdmissionFormWizard />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 8: Application Status Checker ──────────────────────── */}
      <section
        id="status-checker"
        className="bg-white py-20 md:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>Track your application</Eyebrow>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Check Application Status
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Enter your application number to see real-time progress and the
              next steps.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-3xl">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-8 shadow-xl shadow-blue-100/40 md:p-10">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Enter Application Number (e.g., DPA/2026/0001)"
                    value={applicationNo}
                    onChange={(e) => setApplicationNo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleStatusCheck()}
                    className="h-14 rounded-xl border-slate-200 bg-white pl-12 text-base shadow-sm"
                  />
                </div>
                <Button
                  size="lg"
                  className="h-14 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 text-base shadow-lg shadow-blue-200 hover:from-blue-700 hover:to-indigo-700"
                  onClick={() => handleStatusCheck()}
                >
                  Check Status
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Recent applications
                </p>
                <div className="flex flex-wrap gap-2">
                  {sampleAppNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleStatusCheck(num)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-600 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Not Found */}
            {foundStatus === 'not-found' && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Application not found
                  </p>
                  <p className="text-xs text-amber-700">
                    Please check the number and try again, or choose one of the
                    recent applications above.
                  </p>
                </div>
              </div>
            )}

            {/* Found */}
            {foundStatus === 'found' && searchedApp && (
              <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-blue-100/40">
                <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-6 text-white md:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                        Application No
                      </p>
                      <p className="font-mono text-sm text-blue-50">
                        {searchedApp.applicationNo}
                      </p>
                      <h3 className="mt-3 text-2xl font-bold md:text-3xl">
                        {searchedApp.studentName}
                      </h3>
                      <p className="text-sm text-blue-100">
                        Applying for: {searchedApp.class}
                      </p>
                    </div>
                    <Badge className="bg-white/20 text-sm text-white backdrop-blur hover:bg-white/20">
                      {searchedApp.currentStage}
                    </Badge>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-blue-100">Progress</span>
                      <span className="font-bold text-white">
                        {stagePercent}% complete
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-300 to-emerald-500 transition-all duration-700"
                        style={{ width: `${stagePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 md:p-8">
                  <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-500">
                    Stage Timeline
                  </h4>
                  <div className="space-y-0">
                    {searchedApp.timeline.map((entry, idx) => (
                      <div key={entry.stage} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          {entry.status === 'completed' ? (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                              <CheckCircle2 className="h-5 w-5" />
                            </div>
                          ) : entry.status === 'current' ? (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 ring-4 ring-blue-50">
                              <div className="h-3 w-3 animate-pulse rounded-full bg-blue-600" />
                            </div>
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                              <Circle className="h-4 w-4" />
                            </div>
                          )}
                          {idx < searchedApp.timeline.length - 1 && (
                            <div
                              className={`my-1 h-full w-0.5 ${
                                entry.status === 'completed'
                                  ? 'bg-emerald-300'
                                  : 'bg-slate-200'
                              }`}
                            />
                          )}
                        </div>
                        <div className="pb-6">
                          <div className="flex flex-wrap items-center gap-2">
                            <h5
                              className={`text-sm font-bold ${
                                entry.status === 'pending'
                                  ? 'text-slate-400'
                                  : 'text-slate-900'
                              }`}
                            >
                              {entry.stage}
                            </h5>
                            {entry.date && (
                              <span className="flex items-center gap-1 text-xs text-slate-400">
                                <Clock className="h-3 w-3" />
                                {entry.date}
                              </span>
                            )}
                          </div>
                          {entry.note && (
                            <p className="mt-1 text-xs text-slate-500">
                              {entry.note}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Section 9: Contact CTA ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 py-20 text-white md:py-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="pointer-events-none absolute -left-20 top-0 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: contact info */}
            <div>
              <Eyebrow>
                <span className="text-blue-300">Need help?</span>
              </Eyebrow>
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                Have Questions About Admissions?
              </h2>
              <p className="mt-4 max-w-xl text-lg text-blue-100/80">
                Our admissions team is here to guide you through every step of
                the journey. Reach out to us anytime.
              </p>

              <div className="mt-10 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                    <Phone className="h-5 w-5 text-blue-300" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Call Us
                    </p>
                    <p className="text-base font-semibold text-white">
                      {phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                    <Mail className="h-5 w-5 text-blue-300" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Email Us
                    </p>
                    <p className="text-base font-semibold text-white">
                      {email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                    <MapPin className="h-5 w-5 text-blue-300" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Visit Us
                    </p>
                    <p className="text-base font-semibold text-white">
                      {address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: schedule visit card */}
            <div className="relative">
              <div className="rounded-3xl border border-white/20 bg-gradient-to-br from-white/15 to-white/5 p-8 shadow-2xl backdrop-blur-md md:p-10">
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-lg">
                  <School className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-bold text-white md:text-3xl">
                  Schedule a Campus Visit
                </h3>
                <p className="mt-3 text-base text-blue-100/80">
                  Tour our state-of-the-art facilities, meet our faculty, and
                  see the {schoolName} difference firsthand.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    'Guided campus walkthrough',
                    'Meet teachers & administration',
                    'See classrooms, labs & sports facilities',
                    'Q&A with admissions counselor',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-blue-50"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link href="/contact" className="mt-8 block">
                  <Button
                    size="lg"
                    className="w-full bg-white text-blue-950 shadow-xl shadow-blue-950/50 hover:bg-blue-50"
                  >
                    Book a Visit
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
