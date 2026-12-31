'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { formatINR } from '@/lib/selectors';
import { FeeReceiptCard } from '@/components/dashboard/fee-receipt';
import type { FeePayment } from '@/data/fees';
import { Search, RefreshCw } from 'lucide-react';
import { receiptPayments } from '@/lib/fee-receipts';
import { useBatches } from '@/hooks/use-batches';

export default function AdminFeeReceiptsPage() {
  const recordedPayments = useFeesStore((s) => s.payments);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const payments = useMemo(() => receiptPayments(recordedPayments, feeRecords), [recordedPayments, feeRecords]);
  const batches = useBatches();
  useEffect(() => { void useFeesStore.persist.rehydrate(); }, []);
  const institute = useSettingsStore((s) => s.schoolName);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<FeePayment | null>(null);

  const rows = useMemo(() => {
    const list = [...payments].sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => [p.studentName, p.studentId, p.receiptNo, p.razorpayPaymentId, p.razorpayOrderId].some((value) => String(value ?? '').toLowerCase().includes(q)));
  }, [payments, search]);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payment receipts</h1>
        <p className="text-muted-foreground">All fee collections: Cash, UPI, Cheque and online payments</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Total collected · {formatINR(total)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" size="sm" onClick={() => void useFeesStore.persist.rehydrate()}><RefreshCw className="mr-2 h-4 w-4" />Refresh receipts</Button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search student, receipt, Razorpay ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {!rows.length && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No matching payment receipts found.</p>}
          {!!rows.length && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Payment mode</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-mono text-xs">{payment.receiptNo}</TableCell>
                    <TableCell>{payment.studentName}<span className="block text-xs text-muted-foreground">{payment.studentId}</span></TableCell>
                    <TableCell>{batches.find((b) => b.classNumber === payment.class)?.name ?? payment.class}{payment.section ? ` (${payment.section})` : ''}</TableCell>
                    <TableCell className="text-right font-medium">{formatINR(payment.amount)}</TableCell>
                    <TableCell className="text-sm">{payment.paymentDate ? new Date(payment.paymentDate).toLocaleString('en-IN') : 'Not recorded'}</TableCell>
                    <TableCell>
                      <Badge className={payment.dummy ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' : 'bg-green-100 text-green-700 hover:bg-green-100'}>
                        {payment.historical ? 'Historical summary' : payment.dummy ? 'Test Razorpay' : payment.paymentMode}
                      </Badge>
                    </TableCell>
                    <TableCell><Button size="sm" variant="outline" onClick={() => setView(payment)}>View</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <Dialog open={!!view} onOpenChange={(open) => { if (!open) setView(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Receipt</DialogTitle></DialogHeader>
          {view && <FeeReceiptCard payment={view} institute={institute} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
