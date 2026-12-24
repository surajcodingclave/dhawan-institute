'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatCard } from '@/components/dashboard/stat-card';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { familyFeeSummary, formatINR, studentsByFamily } from '@/lib/selectors';
import { getSiblingOrderLabel, type FamilyFeeSummary } from '@/data/families';
import type { FeeRecord } from '@/data/fees';
import { CURRENT_BILLING_MONTH } from '@/data/fees';
import { Users, IndianRupee, Gift, AlertCircle, Receipt, CreditCard, Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

type PayMode = NonNullable<FeeRecord['paymentMode']>;

function statusBadge(status: string) {
  if (status === 'Paid') return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Paid</Badge>;
  if (status === 'Partial') return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Partial</Badge>;
  return <Badge variant="destructive">Pending</Badge>;
}

export default function FamilyFeesPage() {
  const families = useFamiliesStore((s) => s.families);
  const students = useStudentsStore((s) => s.students);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const familyPayments = useFeesStore((s) => s.familyPayments);
  const collectFamilyFees = useFeesStore((s) => s.collectFamilyFees);

  const [view, setView] = useState<FamilyFeeSummary | null>(null);
  const [collectOpen, setCollectOpen] = useState(false);
  const [collectFamilyId, setCollectFamilyId] = useState('');
  const [collectAmount, setCollectAmount] = useState('');
  const [collectMode, setCollectMode] = useState<PayMode>('Cash');
  const [collectRemarks, setCollectRemarks] = useState('');

  const summaries = useMemo(
    () => families.map((f) => familyFeeSummary(f, students, feeRecords)).filter((s) => s.childCount >= 2),
    [families, students, feeRecords]
  );
  const pendingFamilies = summaries.filter((s) => s.due > 0);

  const siblingStudents = students.filter(
    (s) => s.familyId && studentsByFamily(s.familyId, students).length >= 2
  );
  const discountedStudentCount = siblingStudents.filter((s) => s.siblingOrder >= 2).length;
  const totalConcessionMonthly = summaries.reduce((s, x) => s + x.totalDiscount, 0);
  const totalFamilyDue = summaries.reduce((s, x) => s + x.due, 0);
  const totalFamilyCollected = summaries.reduce((s, x) => s + x.paid, 0);

  const openCollect = (summary?: FamilyFeeSummary) => {
    const target = summary ?? pendingFamilies[0] ?? null;
    if (!target) {
      toast.error('No family dues to collect');
      return;
    }
    setCollectFamilyId(target.family.id);
    setCollectAmount(String(target.due));
    setCollectMode('Cash');
    setCollectRemarks('');
    setCollectOpen(true);
  };

  const handleCollect = () => {
    const summary = summaries.find((s) => s.family.id === collectFamilyId);
    if (!summary) {
      toast.error('Select a family');
      return;
    }
    const recordIds = summary.records.filter((r) => r.due > 0).map((r) => r.id);
    if (recordIds.length === 0) {
      toast.error('This family has no pending dues');
      return;
    }
    const amount = Number(collectAmount);
    if (!amount || amount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    const payment = collectFamilyFees(
      summary.family.id,
      summary.family.primaryContact,
      recordIds,
      amount,
      collectMode,
      collectRemarks.trim() || `Combined collection — ${CURRENT_BILLING_MONTH}`
    );
    toast.success(`Collected ${formatINR(amount)} — ${payment.receiptNo}`);
    setCollectOpen(false);
    setView(null);
  };

  const selectedCollectFamily = summaries.find((s) => s.family.id === collectFamilyId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Family / Sibling Fees</h1>
          <p className="text-muted-foreground">
            Monthly combined collection for sibling families — {CURRENT_BILLING_MONTH}
          </p>
        </div>
        <Button onClick={() => openCollect()}>
          <CreditCard className="mr-2 h-4 w-4" />
          Collect Combined Fee
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Sibling Families"
          value={String(summaries.length)}
          change={`${siblingStudents.length} children`}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Collected (This Month)"
          value={formatINR(totalFamilyCollected)}
          change="Multi-child families"
          icon={IndianRupee}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="Sibling Concession"
          value={formatINR(totalConcessionMonthly)}
          change={`${discountedStudentCount} students`}
          icon={Gift}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-100"
        />
        <StatCard
          title="Pending Family Dues"
          value={formatINR(totalFamilyDue)}
          change={`${pendingFamilies.length} families`}
          changeType="negative"
          icon={AlertCircle}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Family Fee Ledger</CardTitle>
            <CardDescription>Net amounts after sibling tuition concession</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Family</TableHead>
                    <TableHead>Siblings</TableHead>
                    <TableHead className="text-right">Concession</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                    <TableHead className="text-right">Due</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaries.map((s) => (
                    <TableRow key={s.family.id}>
                      <TableCell>
                        <p className="font-medium">{s.family.primaryContact}</p>
                        <p className="text-xs text-muted-foreground">{s.family.familyCode}</p>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          {s.children.map((c) => (
                            <p key={c.id} className="text-sm">
                              {c.name}{' '}
                              <span className="text-muted-foreground">
                                ({c.class}-{c.section}
                                {c.siblingOrder > 1 ? ` · ${getSiblingOrderLabel(c.siblingOrder)}` : ''})
                              </span>
                            </p>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-emerald-600">
                        {s.totalDiscount > 0 ? `−${formatINR(s.totalDiscount)}` : '—'}
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatINR(s.netAmount)}</TableCell>
                      <TableCell className="text-right">
                        {s.due > 0 ? (
                          <span className="font-semibold text-red-600">{formatINR(s.due)}</span>
                        ) : (
                          <span className="text-green-600">{formatINR(0)}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">{statusBadge(s.status)}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => setView(s)}>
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

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Combined Receipts
            </CardTitle>
            <CardDescription>Single payment covering all siblings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {familyPayments.map((p) => (
              <div key={p.id} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{p.familyName}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.receiptNo} · {p.paymentDate} · {p.paymentMode}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{p.remarks}</p>
                  </div>
                  <p className="text-sm font-bold text-green-600 shrink-0">{formatINR(p.amount)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{view?.family.primaryContact} — Family Statement</DialogTitle>
            <DialogDescription>Monthly fee with sibling concession — {CURRENT_BILLING_MONTH}</DialogDescription>
          </DialogHeader>
          {view && (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Child</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">Disc.</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                    <TableHead className="text-right">Due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {view.records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <p className="font-medium text-sm">{r.studentName}</p>
                        <p className="text-xs text-muted-foreground">
                          {getSiblingOrderLabel(r.siblingOrder)}
                          {r.discountPercent > 0 ? ` · ${r.discountPercent}% tuition` : ''}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">{formatINR(r.grossAmount)}</TableCell>
                      <TableCell className="text-right text-emerald-600">
                        {r.discountAmount ? `−${formatINR(r.discountAmount)}` : '—'}
                      </TableCell>
                      <TableCell className="text-right">{formatINR(r.amount)}</TableCell>
                      <TableCell className="text-right font-medium">{formatINR(r.due)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell className="font-semibold">Total</TableCell>
                    <TableCell className="text-right font-semibold">{formatINR(view.grossAmount)}</TableCell>
                    <TableCell className="text-right font-semibold text-emerald-600">
                      −{formatINR(view.totalDiscount)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">{formatINR(view.netAmount)}</TableCell>
                    <TableCell className="text-right font-semibold text-red-600">{formatINR(view.due)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              {view.due > 0 && (
                <Button className="w-full" onClick={() => openCollect(view)}>
                  Collect {formatINR(view.due)} Combined
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={collectOpen} onOpenChange={setCollectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Combined Family Fee</DialogTitle>
            <DialogDescription>One payment covering all sibling dues</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Family</Label>
              <Select
                value={collectFamilyId}
                onValueChange={(v) => {
                  if (!v) return;
                  setCollectFamilyId(v);
                  const next = summaries.find((s) => s.family.id === v);
                  if (next) setCollectAmount(String(next.due));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select family" />
                </SelectTrigger>
                <SelectContent>
                  {pendingFamilies.map((s) => (
                    <SelectItem key={s.family.id} value={s.family.id}>
                      {s.family.primaryContact} — {formatINR(s.due)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Amount</Label>
              <Input type="number" value={collectAmount} onChange={(e) => setCollectAmount(e.target.value)} />
              {selectedCollectFamily && (
                <p className="text-xs text-muted-foreground">Due: {formatINR(selectedCollectFamily.due)}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Payment Mode</Label>
              <Select value={collectMode} onValueChange={(v) => v && setCollectMode(v as PayMode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Remarks</Label>
              <Input
                placeholder="Optional remarks"
                value={collectRemarks}
                onChange={(e) => setCollectRemarks(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCollectOpen(false)}>Cancel</Button>
            <Button onClick={handleCollect}>Collect</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
