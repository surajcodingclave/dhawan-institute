'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { formatINR } from '@/lib/selectors';
import type { FeeStructure } from '@/data/fees';
import type { SiblingDiscountTier } from '@/data/families';
import { Plus, Pencil, IndianRupee, Gift } from 'lucide-react';

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-IN');
}

const emptyFeeForm = {
  class: '',
  courseName: '',
  tuitionFee: '',
  transportFee: '',
  examFee: '',
  sportsFee: '',
  labFee: '',
};

export default function FeeSetupPage() {
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const updateStructure = useFeesStore((s) => s.updateStructure);
  const addStructure = useFeesStore((s) => s.addStructure);
  const policy = useFamiliesStore((s) => s.policy);
  const updateTier = useFamiliesStore((s) => s.updateTier);

  const [feeOpen, setFeeOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<number | null>(null);
  const [feeForm, setFeeForm] = useState(emptyFeeForm);
  const [tierOpen, setTierOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<SiblingDiscountTier | null>(null);
  const [concessionPct, setConcessionPct] = useState('');

  const class10 = feeStructure.find((f) => f.class === 10);
  const secondChild = policy.find((t) => t.siblingOrder === 2);
  const exampleGross = class10?.monthly ?? 5583;
  const exampleTuitionMonthly = class10 ? Math.round(class10.tuitionFee / 12) : 3500;
  const examplePct = secondChild?.tuitionDiscountPercent ?? 15;
  const exampleSave = Math.round((exampleTuitionMonthly * examplePct) / 100);

  const openAddFee = () => {
    setEditingClass(null);
    setFeeForm(emptyFeeForm);
    setFeeOpen(true);
  };

  const openEditFee = (fee: FeeStructure) => {
    setEditingClass(fee.class);
    setFeeForm({
      class: String(fee.class),
      courseName: fee.courseName ?? '',
      tuitionFee: String(fee.tuitionFee),
      transportFee: String(fee.transportFee),
      examFee: String(fee.examFee),
      sportsFee: String(fee.sportsFee),
      labFee: String(fee.labFee),
    });
    setFeeOpen(true);
  };

  const handleSaveFee = () => {
    const classNum = Number(feeForm.class);
    if (!classNum) {
      toast.error('Course number is required.');
      return;
    }
    const tuitionFee = Number(feeForm.tuitionFee) || 0;
    const transportFee = Number(feeForm.transportFee) || 0;
    const examFee = Number(feeForm.examFee) || 0;
    const sportsFee = Number(feeForm.sportsFee) || 0;
    const labFee = Number(feeForm.labFee) || 0;
    const patch = { courseName: feeForm.courseName.trim(), tuitionFee, transportFee, examFee, sportsFee, labFee };
    const existing = feeStructure.find((f) => f.class === classNum);
    if (existing || editingClass !== null) {
      updateStructure(editingClass ?? classNum, patch);
      toast.success(`Updated fee for ${feeForm.courseName || `Course ${editingClass ?? classNum}`}`);
    } else {
      const totalAnnual = tuitionFee + transportFee + examFee + sportsFee + labFee;
      addStructure({
        class: classNum,
        ...patch,
        totalAnnual,
        monthly: Math.round(totalAnnual / 12),
      });
      toast.success(`Added fee head for ${feeForm.courseName || `Course ${classNum}`}`);
    }
    setFeeOpen(false);
  };

  const openEditTier = (tier: SiblingDiscountTier) => {
    setEditingTier(tier);
    setConcessionPct(String(tier.tuitionDiscountPercent));
    setTierOpen(true);
  };

  const handleSaveTier = () => {
    if (!editingTier) return;
    const pct = Math.max(0, Math.min(100, Number(concessionPct) || 0));
    updateTier(editingTier.siblingOrder, { tuitionDiscountPercent: pct });
    toast.success(`Updated ${editingTier.label} concession to ${pct}%`);
    setTierOpen(false);
    setEditingTier(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Fee Setup</h1>
          <p className="text-muted-foreground">Configure fee structure and sibling concession policy</p>
        </div>
        <Button onClick={openAddFee}>
          <Plus className="h-4 w-4 mr-2" />
          Add Fee Head
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Gift className="h-5 w-5 text-emerald-600" />
            Sibling Concession Policy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Concession applies to <strong>course fee only</strong>. Test series, study material, doubt support, and other charges are charged in full for every enrolment.
            Sibling order is based on enrolment seniority within the family account (eldest = 1st aspirant).
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sibling Order</TableHead>
                <TableHead>Tuition Discount</TableHead>
                <TableHead>Rule</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {policy.map((tier) => (
                <TableRow key={tier.siblingOrder}>
                  <TableCell className="font-medium">{tier.label}</TableCell>
                  <TableCell>
                    <span className={tier.tuitionDiscountPercent > 0 ? 'text-emerald-600 font-semibold' : ''}>
                      {tier.tuitionDiscountPercent}%
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{tier.description}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => openEditTier(tier)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <p className="font-medium mb-1">Example — JEE Main & Advanced monthly</p>
            <p className="text-muted-foreground">
              Gross {formatINR(exampleGross)} · 2nd child saves {formatINR(exampleSave)} ({examplePct}% of tuition {formatINR(exampleTuitionMonthly)}) · Net {formatINR(exampleGross - exampleSave)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <IndianRupee className="h-5 w-5" />
            IIT-JEE Course Fee Structure (Annual)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course / Batch</TableHead>
                <TableHead className="text-right">Course Fee</TableHead>
                <TableHead className="text-right">Transport Fee</TableHead>
                <TableHead className="text-right">Test Series Fee</TableHead>
                <TableHead className="text-right">Study Material Fee</TableHead>
                <TableHead className="text-right">Doubt Support Fee</TableHead>
                <TableHead className="text-right">Total Annual</TableHead>
                <TableHead className="text-right">Monthly</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feeStructure.map((fee) => (
                <TableRow key={fee.class}>
                  <TableCell className="font-medium">{fee.courseName || `Course ${fee.class}`}</TableCell>
                  <TableCell className="text-right">{formatCurrency(fee.tuitionFee)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(fee.transportFee)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(fee.examFee)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(fee.sportsFee)}</TableCell>
                  <TableCell className="text-right">{fee.labFee > 0 ? formatCurrency(fee.labFee) : '-'}</TableCell>
                  <TableCell className="text-right font-bold">{formatCurrency(fee.totalAnnual)}</TableCell>
                  <TableCell className="text-right font-medium text-muted-foreground">{formatCurrency(fee.monthly)}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => openEditFee(fee)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={feeOpen} onOpenChange={setFeeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingClass !== null ? `Edit Course Fee: ${feeForm.courseName || editingClass}` : 'Add Course Fee'}</DialogTitle>
            <DialogDescription>Amounts are annual. Totals recalculate automatically.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="fee-class">Course ID</Label>
              <Input
                id="fee-class"
                type="number"
                value={feeForm.class}
                disabled={editingClass !== null}
                onChange={(e) => setFeeForm((f) => ({ ...f, class: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fee-course-name">Course / Batch Name</Label>
              <Input id="fee-course-name" placeholder="e.g. JEE Main & Advanced (Class 11)" value={feeForm.courseName} onChange={(e) => setFeeForm((f) => ({ ...f, courseName: e.target.value }))} />
            </div>
            {(['tuitionFee', 'transportFee', 'examFee', 'sportsFee', 'labFee'] as const).map((key) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`fee-${key}`}>{({ tuitionFee: 'Course Fee', transportFee: 'Transport Fee', examFee: 'Test Series Fee', sportsFee: 'Study Material Fee', labFee: 'Doubt Support Fee' } as Record<string, string>)[key]}</Label>
                <Input
                  id={`fee-${key}`}
                  type="number"
                  value={feeForm[key]}
                  onChange={(e) => setFeeForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeeOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveFee}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={tierOpen} onOpenChange={setTierOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit {editingTier?.label} Concession</DialogTitle>
            <DialogDescription>Tuition discount percent for this sibling order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label htmlFor="conc-pct">Tuition Discount %</Label>
            <Input id="conc-pct" type="number" min={0} max={100} value={concessionPct} onChange={(e) => setConcessionPct(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTierOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveTier}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
