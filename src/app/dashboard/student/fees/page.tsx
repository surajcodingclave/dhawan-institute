'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useBatches } from '@/hooks/use-batches';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { formatINR } from '@/lib/selectors';
import { createFeeOrder, openRazorpayCheckout } from '@/lib/razorpay-checkout';
import { FeeReceiptCard } from '@/components/dashboard/fee-receipt';
import type { FeePayment } from '@/data/fees';
import { IndianRupee, CheckCircle2, AlertCircle, Calendar, CreditCard } from 'lucide-react';

function formatDueDate(iso: string) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function StudentFeesPage() {
  const student = useCurrentStudent();
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const payments = useFeesStore((s) => s.payments);
  const payOnline = useFeesStore((s) => s.payOnline);
  const batches = useBatches();
  const institute = useSettingsStore((s) => s.schoolName);
  const [payAmount, setPayAmount] = useState('');
  const [paying, setPaying] = useState(false);
  const [dummyOpen, setDummyOpen] = useState(false);
  const [dummyOrder, setDummyOrder] = useState<{ orderId: string; amount: number } | null>(null);
  const [receipt, setReceipt] = useState<FeePayment | null>(null);

  const batch = student ? batches.find((item) => item.classNumber === student.class) : undefined;
  const structure = student ? feeStructure.find((f) => f.class === student.class) : undefined;
  const myRecords = student ? feeRecords.filter((r) => r.studentId === student.id) : [];
  const myPayments = student ? payments.filter((p) => p.studentId === student.id) : [];
  const courseFee = batch?.fee || structure?.totalAnnual || 0;
  const billed = myRecords.reduce((sum, r) => sum + r.amount, 0);
  const paid = myRecords.reduce((sum, r) => sum + r.paid, 0);
  const totalFee = billed > 0 ? billed : courseFee;
  const pending = Math.max(0, totalFee - paid);
  const paidPercentage = totalFee > 0 ? Math.round((paid / totalFee) * 1000) / 10 : 0;
  const nextDue = myRecords.find((r) => r.due > 0);
  const amountToPay = useMemo(() => {
    const value = Number(payAmount);
    if (Number.isFinite(value) && value > 0) return value;
    return pending;
  }, [payAmount, pending]);

  if (!student) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Fees</h1>
        <p className="text-muted-foreground">Your login is not linked to a student profile, so fees cannot be shown.</p>
      </div>
    );
  }

  const completePayment = (result: { dummy: boolean; orderId: string; paymentId: string; signature?: string }, amount: number) => {
    const payment = payOnline({
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      section: student.section,
      familyId: student.familyId ?? null,
      siblingOrder: student.siblingOrder ?? 1,
      courseFee,
      amount,
      razorpayOrderId: result.orderId,
      razorpayPaymentId: result.paymentId,
      razorpaySignature: result.signature,
      dummy: result.dummy,
    });
    setReceipt(payment);
    setPayAmount('');
    toast.success(`Paid ${formatINR(amount)}. Receipt ${payment.receiptNo} generated.`);
  };

  const startPay = async () => {
    if (pending <= 0) { toast.error('There is no pending fee.'); return; }
    if (amountToPay <= 0 || amountToPay > pending) { toast.error('You cannot pay more than the pending amount.'); return; }
    setPaying(true);
    try {
      const order = await createFeeOrder(amountToPay);
      if (order.dummy) {
        setDummyOrder({ orderId: order.orderId, amount: amountToPay });
        setDummyOpen(true);
        return;
      }
      const result = await openRazorpayCheckout({
        keyId: order.keyId,
        orderId: order.orderId,
        amountPaise: order.amount,
        name: student.name,
        email: student.email,
        description: `Fee payment · ${batch?.name || `Batch ${student.class}`}`,
      });
      completePayment(result, amountToPay);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setPaying(false);
    }
  };

  const confirmDummy = () => {
    if (!dummyOrder) return;
    completePayment({
      dummy: true,
      orderId: dummyOrder.orderId,
      paymentId: `pay_dummy_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`,
    }, dummyOrder.amount);
    setDummyOpen(false);
    setDummyOrder(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Fees</h1>
        <p className="text-muted-foreground">{batch?.name || 'Your batch'} · total, paid, and pending, with Razorpay checkout</p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Total fee</p>
                <p className="text-2xl font-bold">{totalFee ? formatINR(totalFee) : '—'}</p>
                <p className="text-xs text-muted-foreground">{structure?.courseName || batch?.name || 'Batch fee'}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <IndianRupee className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Paid fee</p>
                <p className="text-2xl font-bold text-green-600">{formatINR(paid)}</p>
                <p className="text-xs text-muted-foreground">{totalFee ? `${paidPercentage}% of total` : 'No fee billed yet'}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className={pending > 0 ? 'border-red-200' : undefined}>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Pending</p>
                <p className={`text-2xl font-bold ${pending > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatINR(pending)}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {nextDue ? `Due ${formatDueDate(nextDue.dueDate)}` : pending > 0 ? 'Pay any time' : 'Cleared'}
                </p>
              </div>
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${pending > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                {pending > 0 ? <AlertCircle className="h-6 w-6 text-red-600" /> : <IndianRupee className="h-6 w-6 text-green-600" />}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {totalFee > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">Payment progress</span>
              <span className="text-sm font-bold">{paidPercentage}%</span>
            </div>
            <Progress value={paidPercentage} className="h-3" />
          </CardContent>
        </Card>
      )}

      {pending > 0 && (
        <Card className="border-indigo-200">
          <CardHeader>
            <CardTitle className="text-base">Pay pending fee</CardTitle>
            <CardDescription>Pay with Razorpay. If live keys are not configured, a test checkout still records the payment and generates a receipt.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-3">
            <div className="min-w-40 flex-1">
              <Label htmlFor="pay-amount">Amount (INR)</Label>
              <Input id="pay-amount" className="mt-1" type="number" min={1} max={pending} placeholder={String(pending)} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </div>
            <Button disabled={paying} onClick={() => void startPay()}>
              <CreditCard className="mr-2 h-4 w-4" />
              {paying ? 'Opening Razorpay…' : `Pay ${formatINR(amountToPay)}`}
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fee ledger</CardTitle>
          <CardDescription>Invoices for this student</CardDescription>
        </CardHeader>
        <CardContent>
          {!myRecords.length && (
            <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
              No invoice has been created yet. Total fee is {totalFee ? formatINR(totalFee) : '—'}. Paying the pending amount will generate an invoice and receipt here.
            </p>
          )}
          {!!myRecords.length && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead>Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myRecords.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.billingMonth || '—'}</TableCell>
                    <TableCell className="text-right">{formatINR(row.amount)}</TableCell>
                    <TableCell className="text-right text-green-600">{formatINR(row.paid)}</TableCell>
                    <TableCell className="text-right">{row.due > 0 ? <span className="font-medium text-red-600">{formatINR(row.due)}</span> : formatINR(0)}</TableCell>
                    <TableCell className="text-center">
                      <Badge className={row.status === 'Paid' ? 'bg-green-100 text-green-700 hover:bg-green-100' : undefined} variant={row.status === 'Pending' ? 'destructive' : 'secondary'}>{row.status}</Badge>
                    </TableCell>
                    <TableCell>{formatDueDate(row.dueDate)}</TableCell>
                    <TableCell className="text-xs">{row.receiptNo ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">My receipts</CardTitle>
          <CardDescription>Payment receipts for this student</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!myPayments.length && <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Receipts appear here after you pay.</p>}
          {myPayments.map((payment) => (
            <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4">
              <div>
                <p className="font-medium">{payment.receiptNo} · {formatINR(payment.amount)}</p>
                <p className="text-xs text-muted-foreground">{new Date(payment.paymentDate).toLocaleString('en-IN')} · {payment.paymentMode}{payment.dummy ? ' (test)' : ''}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setReceipt(payment)}>View receipt</Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={dummyOpen} onOpenChange={setDummyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Razorpay (test)</DialogTitle>
            <DialogDescription>Live API keys are not configured, so this is a test checkout. The amount will be marked paid and a receipt will be generated.</DialogDescription>
          </DialogHeader>
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <p className="text-xs text-slate-400">Razorpay</p>
            <p className="text-2xl font-bold">{dummyOrder ? formatINR(dummyOrder.amount) : ''}</p>
            <p className="mt-1 font-mono text-xs text-slate-400">{dummyOrder?.orderId}</p>
          </div>
          <Button onClick={confirmDummy}>Pay with dummy UPI / card</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receipt} onOpenChange={(open) => { if (!open) setReceipt(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment receipt</DialogTitle>
            <DialogDescription>Print or save this copy. The same payment also appears in the admin receipts list.</DialogDescription>
          </DialogHeader>
          {receipt && <FeeReceiptCard payment={receipt} institute={institute} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
