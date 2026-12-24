'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { toast } from 'sonner';
import {
  getAllFamilyFeeSummaries,
  getSiblingOrderLabel,
  getStudentsByFamily,
  getFamilyById,
  type FamilyFeeSummary,
  type Family,
} from '@/data/families';
import type { Student } from '@/data/students';
import { CURRENT_BILLING_MONTH } from '@/data/fees';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useFeesStore } from '@/lib/stores/fees-store';
import { calculateSiblingFeeFromStructure, formatINR } from '@/lib/selectors';
import { downloadCsv } from '@/lib/export';
import { Users, Link2, Gift, IndianRupee, Search, Eye, UserPlus, Percent, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

function statusBadge(status: string) {
  if (status === 'Paid') return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Paid</Badge>;
  if (status === 'Partial') return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Partial</Badge>;
  return <Badge variant="destructive">Pending</Badge>;
}

function nextAvailableSiblingOrder(familyId: string, allStudents: Student[]): number {
  if (!familyId) return 1;
  const children = getStudentsByFamily(familyId, allStudents);
  if (children.length === 0) return 1;
  const maxOrder = Math.max(...children.map((s) => s.siblingOrder));
  return Math.min(maxOrder + 1, 4);
}

export default function FamiliesPage() {
  const families = useFamiliesStore((s) => s.families);
  const policy = useFamiliesStore((s) => s.policy);
  const students = useStudentsStore((s) => s.students);
  const updateStudent = useStudentsStore((s) => s.updateStudent);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const collectFamilyFees = useFeesStore((s) => s.collectFamilyFees);
  const [search, setSearch] = useState('');
  const [viewFamily, setViewFamily] = useState<FamilyFeeSummary | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);

  const [linkFamilyId, setLinkFamilyId] = useState('');
  const [familyQuery, setFamilyQuery] = useState('');
  const [familyListOpen, setFamilyListOpen] = useState(false);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentListOpen, setStudentListOpen] = useState(false);

  const resetLinkForm = () => {
    setLinkFamilyId('');
    setFamilyQuery('');
    setFamilyListOpen(false);
    setStudentQuery('');
    setSelectedStudent(null);
    setStudentListOpen(false);
  };

  const applyFamilyId = (familyId: string) => {
    setLinkFamilyId(familyId);
    setFamilyQuery('');
    setFamilyListOpen(false);
  };

  const selectedFamily: Family | undefined = linkFamilyId
    ? getFamilyById(linkFamilyId, families)
    : undefined;

  const familyChildren = useMemo(
    () => (linkFamilyId ? getStudentsByFamily(linkFamilyId, students) : []),
    [linkFamilyId, students]
  );

  const suggestedOrder = nextAvailableSiblingOrder(linkFamilyId, students);

  const searchableFamilies = useMemo(() => {
    const q = familyQuery.trim().toLowerCase();
    return families
      .filter((f) => f.status === 'active')
      .filter((f) => {
        if (!q) return true;
        const kids = getStudentsByFamily(f.id, students)
          .map((c) => c.name)
          .join(' ')
          .toLowerCase();
        return (
          f.fatherName.toLowerCase().includes(q) ||
          f.motherName.toLowerCase().includes(q) ||
          f.primaryContact.toLowerCase().includes(q) ||
          f.familyCode.toLowerCase().includes(q) ||
          f.phone.includes(q) ||
          f.email.toLowerCase().includes(q) ||
          kids.includes(q)
        );
      })
      .slice(0, 8);
  }, [familyQuery, families, students]);

  const linkableStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return students
      .filter((s) => s.status === 'active')
      .filter((s) => {
        if (linkFamilyId && s.familyId === linkFamilyId) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.fatherName.toLowerCase().includes(q) ||
          s.phone.includes(q) ||
          `${s.class}-${s.section}`.includes(q)
        );
      })
      .slice(0, 8);
  }, [studentQuery, linkFamilyId, students]);

  const summaries = useMemo(
    () => getAllFamilyFeeSummaries(families, students, feeRecords).filter((s) => s.childCount >= 2),
    [families, students, feeRecords]
  );
  const stats = useMemo(() => {
    const siblingStudentCount = summaries.reduce((n, s) => n + s.childCount, 0);
    const discountedStudentCount = summaries.reduce(
      (n, s) => n + s.children.filter((c) => c.siblingOrder >= 2).length,
      0
    );
    return {
      multiChildFamilyCount: summaries.length,
      siblingStudentCount,
      discountedStudentCount,
      totalConcessionMonthly: summaries.reduce((n, s) => n + s.totalDiscount, 0),
      familiesWithDue: summaries.filter((s) => s.due > 0).length,
      totalFamilyDue: summaries.reduce((n, s) => n + s.due, 0),
    };
  }, [summaries]);

  const filtered = summaries.filter((s) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      s.family.fatherName.toLowerCase().includes(q) ||
      s.family.familyCode.toLowerCase().includes(q) ||
      s.family.phone.includes(q) ||
      s.children.some((c) => c.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Families &amp; Siblings</h1>
          <p className="text-muted-foreground">
            Link siblings, apply monthly tuition concessions, and collect combined family fees
          </p>
        </div>
        <Button
          onClick={() => {
            resetLinkForm();
            setLinkOpen(true);
          }}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Link Siblings
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Sibling Families"
          value={String(stats.multiChildFamilyCount)}
          change={`${stats.siblingStudentCount} students`}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="With Concession"
          value={String(stats.discountedStudentCount)}
          change="2nd / 3rd+ child"
          icon={Gift}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
        />
        <StatCard
          title="Sibling Savings (This Month)"
          value={formatINR(stats.totalConcessionMonthly)}
          change="Tuition concession"
          icon={Percent}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
        />
        <StatCard
          title="Family Dues"
          value={formatINR(stats.totalFamilyDue)}
          change={`${stats.familiesWithDue} families pending`}
          changeType="negative"
          icon={IndianRupee}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sibling Concession Policy</CardTitle>
          <CardDescription>
            Discount applies on tuition fee only. Transport, exam, sports, and lab fees remain full.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {policy.map((tier) => (
              <div key={tier.siblingOrder} className="rounded-lg border p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold">{tier.label}</p>
                  <Badge variant={tier.tuitionDiscountPercent === 0 ? 'secondary' : 'default'}>
                    {tier.tuitionDiscountPercent}%
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{tier.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Sibling Families</CardTitle>
            <CardDescription>Families with 2 or more enrolled children</CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-8"
              placeholder="Search family, child, phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Family</TableHead>
                  <TableHead>Children</TableHead>
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Concession</TableHead>
                  <TableHead className="text-right">Net Due</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow key={s.family.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{s.family.fatherName}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.family.familyCode} · {s.family.phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {s.children.map((c) => (
                          <Badge key={c.id} variant="outline" className="font-normal">
                            {c.name.split(' ')[0]} · {c.class}-{c.section}
                            {c.siblingOrder > 1 && (
                              <span className="ml-1 text-emerald-600">-{getSiblingDiscountPercentBadge(c.siblingOrder)}</span>
                            )}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{s.childCount} siblings linked</p>
                    </TableCell>
                    <TableCell className="text-right">{formatINR(s.grossAmount)}</TableCell>
                    <TableCell className="text-right text-emerald-600">
                      {s.totalDiscount > 0 ? `−${formatINR(s.totalDiscount)}` : '—'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {s.due > 0 ? (
                        <span className="text-red-600">{formatINR(s.due)}</span>
                      ) : (
                        <span className="text-green-600">{formatINR(0)}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">{statusBadge(s.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setViewFamily(s)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Family detail dialog */}
      <Dialog open={!!viewFamily} onOpenChange={(o) => !o && setViewFamily(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewFamily?.family.fatherName} Family</DialogTitle>
            <DialogDescription>
              {viewFamily?.family.familyCode} · Combined sibling fee statement (January 2026)
            </DialogDescription>
          </DialogHeader>
          {viewFamily && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MiniStat label="Children" value={String(viewFamily.childCount)} />
                <MiniStat label="Gross" value={formatINR(viewFamily.grossAmount)} />
                <MiniStat label="Concession" value={formatINR(viewFamily.totalDiscount)} accent="text-emerald-600" />
                <MiniStat label="Balance Due" value={formatINR(viewFamily.due)} accent={viewFamily.due > 0 ? 'text-red-600' : 'text-green-600'} />
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Child</TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead className="text-right">Gross</TableHead>
                      <TableHead className="text-right">Disc.</TableHead>
                      <TableHead className="text-right">Net</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {viewFamily.records.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <p className="font-medium">{r.studentName}</p>
                          <p className="text-xs text-muted-foreground">
                            Class {r.class}-{r.section}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-normal">
                            {getSiblingOrderLabel(r.siblingOrder)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatINR(r.grossAmount)}</TableCell>
                        <TableCell className="text-right text-emerald-600">
                          {r.discountAmount > 0 ? `−${formatINR(r.discountAmount)}` : '—'}
                        </TableCell>
                        <TableCell className="text-right font-medium">{formatINR(r.amount)}</TableCell>
                        <TableCell className="text-right text-green-600">{formatINR(r.paid)}</TableCell>
                        <TableCell className="text-center">{statusBadge(r.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    const recordIds = viewFamily.records.filter((r) => r.due > 0).map((r) => r.id);
                    if (recordIds.length === 0) {
                      toast.info('No pending dues for this family.');
                      return;
                    }
                    collectFamilyFees(
                      viewFamily.family.id,
                      viewFamily.family.primaryContact,
                      recordIds,
                      viewFamily.due,
                      'Online',
                      'Combined family collection'
                    );
                    toast.success(`Collected ${formatINR(viewFamily.due)} for ${viewFamily.family.fatherName} family`);
                    setViewFamily(null);
                  }}
                  disabled={viewFamily.due === 0}
                >
                  <IndianRupee className="mr-2 h-4 w-4" />
                  Collect Combined Fee
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    downloadCsv(
                      `${viewFamily.family.familyCode}-statement.csv`,
                      viewFamily.records.map((r) => ({ ...r }))
                    );
                    toast.success('Downloaded family fee statement');
                  }}
                >
                  Export Statement
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Link siblings dialog */}
      <Dialog
        open={linkOpen}
        onOpenChange={(open) => {
          setLinkOpen(open);
          if (!open) resetLinkForm();
        }}
      >
        <DialogContent className="sm:max-w-md overflow-visible">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Link Siblings to Family
            </DialogTitle>
            <DialogDescription>
              Connect existing students under one parent/guardian account. Sibling order determines concession.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Primary Parent / Family</Label>
              {selectedFamily ? (
                <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                  <div className="h-9 w-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-sm font-bold shrink-0">
                    {selectedFamily.fatherName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFamily.fatherName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {selectedFamily.familyCode} · {selectedFamily.phone} ·{' '}
                      {familyChildren.length} child{familyChildren.length === 1 ? '' : 'ren'}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      setLinkFamilyId('');
                      setFamilyQuery('');
                      setFamilyListOpen(true);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    className="pl-8 w-full"
                    placeholder="Search parent, family code, phone, child…"
                    value={familyQuery}
                    onChange={(e) => {
                      setFamilyQuery(e.target.value);
                      setFamilyListOpen(true);
                    }}
                    onFocus={() => setFamilyListOpen(true)}
                    autoComplete="off"
                  />
                  {familyListOpen && (
                    <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md">
                      {searchableFamilies.length === 0 ? (
                        <p className="px-3 py-3 text-sm text-muted-foreground">
                          {familyQuery.trim()
                            ? 'No families match your search'
                            : 'Type a parent name or family code'}
                        </p>
                      ) : (
                        <ul className="max-h-56 overflow-y-auto py-1">
                          {searchableFamilies.map((f) => {
                            const kids = getStudentsByFamily(f.id, students);
                            return (
                              <li key={f.id}>
                                <button
                                  type="button"
                                  className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-accent transition-colors"
                                  onClick={() => applyFamilyId(f.id)}
                                >
                                  <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                    {f.fatherName.charAt(0)}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate">{f.fatherName}</p>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {f.familyCode} · {f.phone}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {kids.length > 0
                                        ? kids.map((c) => c.name.split(' ')[0]).join(', ')
                                        : 'No children linked yet'}
                                      {kids.length > 0 ? ` · ${kids.length} linked` : ''}
                                    </p>
                                  </div>
                                  <Check className="h-4 w-4 text-muted-foreground shrink-0 opacity-0" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Student to Link</Label>
              {selectedStudent ? (
                <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold shrink-0">
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedStudent.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedStudent.id} · Class {selectedStudent.class}-{selectedStudent.section} ·{' '}
                      {selectedStudent.fatherName}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      setSelectedStudent(null);
                      setStudentQuery('');
                      setStudentListOpen(true);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    className="pl-8 w-full"
                    placeholder="Search by name, ID, father, phone…"
                    value={studentQuery}
                    onChange={(e) => {
                      setStudentQuery(e.target.value);
                      setStudentListOpen(true);
                    }}
                    onFocus={() => setStudentListOpen(true)}
                    autoComplete="off"
                  />
                  {studentListOpen && (
                    <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md">
                      {linkableStudents.length === 0 ? (
                        <p className="px-3 py-3 text-sm text-muted-foreground">
                          {studentQuery.trim()
                            ? 'No students match your search'
                            : 'Type a name or student ID to search'}
                        </p>
                      ) : (
                        <ul className="max-h-56 overflow-y-auto py-1">
                          {linkableStudents.map((s) => (
                            <li key={s.id}>
                              <button
                                type="button"
                                className={cn(
                                  'flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-accent transition-colors'
                                )}
                                onClick={() => {
                                  setSelectedStudent(s);
                                  setStudentQuery('');
                                  setStudentListOpen(false);
                                  if (!linkFamilyId && s.familyId) {
                                    applyFamilyId(s.familyId);
                                  }
                                }}
                              >
                                <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                  {s.name.charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium truncate">{s.name}</p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {s.id} · Class {s.class}-{s.section}
                                    {s.familyId ? ` · Already in ${s.familyId}` : ' · No family yet'}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    Father: {s.fatherName} · {s.phone}
                                  </p>
                                </div>
                                <Check className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Sibling Order</Label>
              {linkFamilyId ? (
                <div className="rounded-lg border bg-muted/40 px-3 py-3 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{getSiblingOrderLabel(suggestedOrder)}</p>
                      <p className="text-xs text-muted-foreground">
                        Assigned automatically
                        {familyChildren.length > 0
                          ? ` — ${familyChildren.length} child${familyChildren.length > 1 ? 'ren' : ''} already linked`
                          : ' — first child in this family'}
                      </p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 shrink-0">
                      {policy.find((t) => t.siblingOrder === suggestedOrder)?.tuitionDiscountPercent ?? 0}% tuition
                    </Badge>
                  </div>
                  {familyChildren.length > 0 && (
                    <div className="border-t pt-2 space-y-1">
                      {familyChildren.map((c) => (
                        <p key={c.id} className="text-xs text-muted-foreground">
                          {getSiblingOrderLabel(c.siblingOrder)} — {c.name}
                        </p>
                      ))}
                      <p className="text-xs font-medium text-foreground pt-0.5">
                        New link → {getSiblingOrderLabel(suggestedOrder)}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed px-3 py-3">
                  <p className="text-sm text-muted-foreground">
                    Select a family first. Order will be set automatically to next available (current + 1).
                  </p>
                </div>
              )}
            </div>

            {linkFamilyId && selectedStudent && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 space-y-2">
                <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                  Monthly fee preview — {CURRENT_BILLING_MONTH}
                </p>
                {(() => {
                  const structure = feeStructure.find((f) => f.class === selectedStudent.class);
                  const full = calculateSiblingFeeFromStructure(structure, 1);
                  const withOrder = calculateSiblingFeeFromStructure(structure, suggestedOrder);
                  return (
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                          {selectedStudent.name} · Class {selectedStudent.class}-{selectedStudent.section}
                        </span>
                        <span className="font-medium">{getSiblingOrderLabel(suggestedOrder)}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Full monthly fee</span>
                        <span>{formatINR(full.grossMonthly)}</span>
                      </div>
                      <div className="flex justify-between gap-2 text-emerald-700">
                        <span>Sibling concession</span>
                        <span>
                          {withOrder.discountAmount > 0
                            ? `−${formatINR(withOrder.discountAmount)} (${withOrder.discountPercent}% tuition)`
                            : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-emerald-200 pt-1.5 font-semibold">
                        <span>Net monthly payable</span>
                        <span>{formatINR(withOrder.netMonthly)}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setLinkOpen(false);
                resetLinkForm();
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={!linkFamilyId || !selectedStudent}
              onClick={() => {
                if (!selectedStudent || !linkFamilyId) return;
                const family = families.find((f) => f.id === linkFamilyId);
                updateStudent(selectedStudent.id, {
                  familyId: linkFamilyId,
                  siblingOrder: suggestedOrder,
                });
                toast.success(`Linked ${selectedStudent.name} to ${family?.fatherName ?? 'family'}`);
                setLinkOpen(false);
                resetLinkForm();
              }}
            >
              Link Sibling
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-sm font-bold ${accent ?? ''}`}>{value}</p>
    </div>
  );
}

function getSiblingDiscountPercentBadge(order: number) {
  const map: Record<number, string> = { 2: '15%', 3: '25%', 4: '30%' };
  return map[order] ?? '30%';
}
