'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useFeesStore } from '@/lib/stores/fees-store';
import { downloadCsv } from '@/lib/export';
import { formatINR } from '@/lib/selectors';
import type { FeeStructure } from '@/data/fees';
import {
  IndianRupee,
  Edit,
  Download,
  Plus,
} from 'lucide-react';

export default function FeeStructurePage() {
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const updateStructure = useFeesStore((s) => s.updateStructure);

  const [editRow, setEditRow] = useState<FeeStructure | null>(null);
  const [tuitionFee, setTuitionFee] = useState('');
  const [transportFee, setTransportFee] = useState('');
  const [examFee, setExamFee] = useState('');
  const [sportsFee, setSportsFee] = useState('');
  const [labFee, setLabFee] = useState('');

  const openEdit = (fs: FeeStructure) => {
    setEditRow(fs);
    setTuitionFee(String(fs.tuitionFee));
    setTransportFee(String(fs.transportFee));
    setExamFee(String(fs.examFee));
    setSportsFee(String(fs.sportsFee));
    setLabFee(String(fs.labFee));
  };

  const handleSave = () => {
    if (!editRow) return;
    updateStructure(editRow.class, {
      tuitionFee: Number(tuitionFee) || 0,
      transportFee: Number(transportFee) || 0,
      examFee: Number(examFee) || 0,
      sportsFee: Number(sportsFee) || 0,
      labFee: Number(labFee) || 0,
    });
    toast.success(`Fee structure updated for Class ${editRow.class}`);
    setEditRow(null);
  };

  const handleDownload = () => {
    downloadCsv(
      'fee-structure.csv',
      feeStructure.map((fs) => ({
        class: fs.class,
        tuitionFee: fs.tuitionFee,
        transportFee: fs.transportFee,
        examFee: fs.examFee,
        sportsFee: fs.sportsFee,
        labFee: fs.labFee,
        totalAnnual: fs.totalAnnual,
        monthly: fs.monthly,
      }))
    );
    toast.success('Fee structure downloaded');
  };

  const lowest = feeStructure.length ? Math.min(...feeStructure.map((f) => f.totalAnnual)) : 0;
  const highest = feeStructure.length ? Math.max(...feeStructure.map((f) => f.totalAnnual)) : 0;
  const average = feeStructure.length
    ? Math.round(feeStructure.reduce((s, f) => s + f.totalAnnual, 0) / feeStructure.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Fee Structure</h2>
          <p className="text-muted-foreground">Class-wise annual fee breakdown</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button onClick={() => toast.info('Fee heads are edited per class')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Component
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <IndianRupee className="h-4 w-4" />
            Fee Structure - Academic Year 2025-26
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 font-medium text-muted-foreground">Class</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Tuition</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Transport</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Exam</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Sports</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Lab</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Total Annual</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Monthly</th>
                  <th className="text-right py-3 font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {feeStructure.map((fs) => (
                  <tr key={fs.class} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="py-3 font-medium">Class {fs.class}</td>
                    <td className="py-3 text-right">{formatINR(fs.tuitionFee)}</td>
                    <td className="py-3 text-right">{formatINR(fs.transportFee)}</td>
                    <td className="py-3 text-right">{formatINR(fs.examFee)}</td>
                    <td className="py-3 text-right">{formatINR(fs.sportsFee)}</td>
                    <td className="py-3 text-right">{fs.labFee > 0 ? formatINR(fs.labFee) : '-'}</td>
                    <td className="py-3 text-right font-semibold">{formatINR(fs.totalAnnual)}</td>
                    <td className="py-3 text-right font-semibold text-blue-600">{formatINR(fs.monthly)}</td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(fs)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground">Lowest Annual Fee</p>
            <p className="text-xl font-bold">{formatINR(lowest)}</p>
            <p className="text-xs text-muted-foreground">Class 1 &amp; 2</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground">Highest Annual Fee</p>
            <p className="text-xl font-bold">{formatINR(highest)}</p>
            <p className="text-xs text-muted-foreground">Class 12</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground">Average Annual Fee</p>
            <p className="text-xl font-bold">{formatINR(average)}</p>
            <p className="text-xs text-muted-foreground">Across all classes</p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!editRow} onOpenChange={(open) => { if (!open) setEditRow(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Fee — Class {editRow?.class}</DialogTitle>
            <DialogDescription>Annual totals recalculate automatically</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-2">
              <Label>Tuition</Label>
              <Input type="number" value={tuitionFee} onChange={(e) => setTuitionFee(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Transport</Label>
              <Input type="number" value={transportFee} onChange={(e) => setTransportFee(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Exam</Label>
              <Input type="number" value={examFee} onChange={(e) => setExamFee(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Sports</Label>
              <Input type="number" value={sportsFee} onChange={(e) => setSportsFee(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Lab</Label>
              <Input type="number" value={labFee} onChange={(e) => setLabFee(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRow(null)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
