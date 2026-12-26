'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatCard } from '@/components/dashboard/stat-card';
import { toast } from 'sonner';
import { CURRENT_BILLING_MONTH } from '@/data/fees';
import type { FeeRecord } from '@/data/fees';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useBatches } from '@/hooks/use-batches';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { formatINR } from '@/lib/selectors';
import { IndianRupee, Clock, TrendingUp, Gift, Receipt, Eye, Bell } from 'lucide-react';

function getStatusBadge(status: string) {
  switch (status) {
    case 'Paid':
      return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Paid</Badge>;
    case 'Partial':
      return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Partial</Badge>;
    case 'Pending':
      return <Badge variant="destructive">Pending</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export default function FeesPage() {
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const collectFee = useFeesStore((s) => s.collectFee);
  const addFeeRecord = useFeesStore((s) => s.addFeeRecord);
  const students = useStudentsStore((s) => s.students);
  const batches = useBatches();
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const [viewRecord, setViewRecord] = useState<FeeRecord | null>(null);
  const [showCollectForm, setShowCollectForm] = useState(false);

  const [collectStudent, setCollectStudent] = useState('');
  const [collectBatch, setCollectBatch] = useState('');
  const [receiptRecord, setReceiptRecord] = useState<FeeRecord | null>(null);
  const [receiptAmount, setReceiptAmount] = useState(0);
  const [collectAmount, setCollectAmount] = useState('');
  const [collectMode, setCollectMode] = useState('');
  const [collectRef, setCollectRef] = useState('');
  const [collectRemarks, setCollectRemarks] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  const ledger = students.map((student) => {
    const record = feeRecords.find((row) => row.studentId === student.id);
    const batchFee = batches.find((batch) => batch.classNumber === student.class)?.fee ?? 0;
    return { student, record, total: record?.amount ?? batchFee, paid: record?.paid ?? 0, due: record?.due ?? batchFee };
  });
  const pendingRecords = feeRecords.filter((r) => r.status === 'Pending' || r.status === 'Partial');
  const totalCollected = ledger.reduce((s, r) => s + r.paid, 0);
  const totalPending = ledger.reduce((s, r) => s + r.due, 0);
  const siblingConcession = feeRecords.reduce((s, r) => s + r.discountAmount, 0);
  const discountedCount = feeRecords.filter((r) => r.discountAmount > 0).length;

  const filteredStudents = students.filter(
    (s) => (!collectBatch || s.class === Number(collectBatch)) && (s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.id.toLowerCase().includes(studentSearch.toLowerCase()))
  );

  const resetCollectForm = () => {
    setCollectStudent(''); setCollectBatch(''); setCollectAmount(''); setCollectMode('');
    setCollectRef(''); setCollectRemarks(''); setStudentSearch('');
  };

  const handleCollectFee = () => {
    const student = students.find((s) => s.id === collectStudent);
    let record = feeRecords.find((r) => r.studentId === collectStudent);
    if (!student) {
      toast.error('Select a student.');
      return;
    }
    const batchFee = batches.find((batch) => batch.classNumber === student.class)?.fee ?? 0;
    if (!record && batchFee <= 0) { toast.error('Configure this batch fee before collecting payment.'); return; }
    const amount = Number(collectAmount) || 0;
    if (amount <= 0 || amount > (record?.due ?? batchFee)) {
      toast.error('Enter a valid amount.');
      return;
    }
    if (!record) record = addFeeRecord({ studentId: student.id, studentName: student.name, class: student.class, section: student.section, feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: batchFee, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: student.familyId ?? null, siblingOrder: student.siblingOrder ?? 1, amount: batchFee, paid: 0, due: batchFee, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: new Date().toISOString().slice(0, 10) });
    const mode = collectMode === 'UPI' ? 'UPI' : collectMode === 'Cheque' ? 'Cheque' : collectMode === 'Cash' ? 'Cash' : 'Online';
    const paidRecord = collectFee(record.id, amount, mode);
    if (paidRecord) { setReceiptRecord(paidRecord); setReceiptAmount(amount); }
    toast.success(`Collected ${formatINR(amount)} for ${student.name}`);
    setShowCollectForm(false);
    resetCollectForm();
  };

  const viewFeeStructure = viewRecord ? feeStructure.find((f) => f.class === viewRecord.class) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fee Management</h1>
          <p className="text-muted-foreground">Monthly fee collection for {CURRENT_BILLING_MONTH} — pending dues and concessions</p>
        </div>
        <Button onClick={() => setShowCollectForm(true)}>
          <Receipt className="mr-2 h-4 w-4" />
          Collect Fee
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Collected" value={formatINR(totalCollected)} change="January 2026 ledger" icon={IndianRupee} iconColor="text-green-600" iconBg="bg-green-100" />
        <StatCard title="Pending Fees" value={formatINR(totalPending)} change={`${pendingRecords.length} students`} changeType="negative" icon={Clock} iconColor="text-red-600" iconBg="bg-red-100" />
        <StatCard title="This Month" value={formatINR(totalCollected)} change="From fee ledger" changeType="positive" icon={TrendingUp} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard title="Sibling Concessions" value={formatINR(siblingConcession)} change={`${discountedCount} siblings`} icon={Gift} iconColor="text-emerald-600" iconBg="bg-emerald-100" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fee Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Billing Month</TableHead>
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Concession</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.map(({ student, record, total, paid, due }) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}<span className="block text-xs text-slate-500">{student.id}</span></TableCell>
                    <TableCell>{batches.find((batch) => batch.classNumber === student.class)?.name || `Batch ${student.class}`} · {student.section}</TableCell>
                    <TableCell>{record?.billingMonth || 'Batch fee'}</TableCell>
                    <TableCell className="text-right">{formatINR(record?.grossAmount ?? total)}</TableCell>
                    <TableCell className="text-right">{formatINR(record?.discountAmount ?? 0)}</TableCell>
                    <TableCell className="text-right font-medium">{formatINR(total)}</TableCell>
                    <TableCell className="text-right text-green-700">{formatINR(paid)}</TableCell>
                    <TableCell className="text-right font-semibold text-red-700">{formatINR(due)}</TableCell>
                    <TableCell className="text-center">{getStatusBadge(record?.status || (due > 0 ? 'Pending' : 'Paid'))}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-2">{due > 0 && <Button size="sm" onClick={() => { setCollectStudent(student.id); setCollectBatch(String(student.class)); setStudentSearch(student.name); setCollectAmount(String(due)); setShowCollectForm(true); }}><Receipt className="mr-1 h-3.5 w-3.5" />Pay</Button>}{record && <Button size="sm" variant="outline" onClick={() => setViewRecord(record)}><Eye className="mr-1 h-3.5 w-3.5" />View</Button>}</div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-red-600">Fee Defaulters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-right">Total Due</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingRecords.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.studentName}</TableCell>
                    <TableCell>{r.class}-{r.section}</TableCell>
                    <TableCell className="text-right text-red-600 font-semibold">
                      {r.due.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-center">{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          sendMessage({
                            to: r.studentName,
                            recipient: r.studentName,
                            recipientCount: 1,
                            subject: `Fee reminder — ${r.billingMonth}`,
                            body: `Dear Parent, a fee of ${formatINR(r.due)} is pending for ${r.studentName}.`,
                            channel: 'SMS',
                            senderRole: 'admin',
                          });
                          toast.success(`Reminder sent for ${r.studentName}`);
                        }}
                      >
                        <Bell className="mr-1 h-3.5 w-3.5" />
                        Send Reminder
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* VIEW FEE DETAIL MODAL */}
      <Dialog open={!!viewRecord} onOpenChange={(open) => !open && setViewRecord(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Fee Details - {viewRecord?.studentName}</DialogTitle>
            <DialogDescription>Complete fee breakdown and payment history</DialogDescription>
          </DialogHeader>
          {viewRecord && (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Payment Status</span>
                {getStatusBadge(viewRecord.status)}
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-semibold">Student Information</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> {viewRecord.studentName}</div>
                  <div><span className="text-muted-foreground">ID:</span> {viewRecord.studentId}</div>
                  <div><span className="text-muted-foreground">Class:</span> {viewRecord.class}-{viewRecord.section}</div>
                  <div><span className="text-muted-foreground">Fee Type:</span> {viewRecord.feeType}</div>
                  <div><span className="text-muted-foreground">Billing Month:</span> {viewRecord.billingMonth}</div>
                  <div><span className="text-muted-foreground">Due Date:</span> {new Date(viewRecord.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                </div>
              </div>

              {viewFeeStructure && (
                <div className="rounded-lg border p-3 space-y-2">
                  <h4 className="text-sm font-semibold">Fee Structure</h4>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Tuition Fee (Annual)</span><span>{viewFeeStructure.tuitionFee.toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Transport Fee</span><span>{viewFeeStructure.transportFee.toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Exam Fee</span><span>{viewFeeStructure.examFee.toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Sports Fee</span><span>{viewFeeStructure.sportsFee.toLocaleString('en-IN')}</span></div>
                    {viewFeeStructure.labFee > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Lab Fee</span><span>{viewFeeStructure.labFee.toLocaleString('en-IN')}</span></div>
                    )}
                    <div className="flex justify-between border-t pt-1.5 font-semibold"><span>Total Annual</span><span>{viewFeeStructure.totalAnnual.toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Monthly</span><span>{viewFeeStructure.monthly.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
              )}

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-semibold">Payment Summary — {viewRecord.billingMonth}</h4>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Gross Amount</span><span>{viewRecord.grossAmount.toLocaleString('en-IN')}</span></div>
                  {viewRecord.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Sibling Concession ({viewRecord.discountPercent}%)</span>
                      <span>−{viewRecord.discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium"><span className="text-muted-foreground">Net Payable</span><span>{viewRecord.amount.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between text-green-600"><span>Amount Paid</span><span>{viewRecord.paid.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between text-red-600 font-semibold border-t pt-1.5"><span>Balance Due</span><span>{viewRecord.due.toLocaleString('en-IN')}</span></div>
                </div>
              </div>

              {viewRecord.paymentDate && (
                <div className="rounded-lg border p-3 space-y-2">
                  <h4 className="text-sm font-semibold">Last Payment</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-muted-foreground">Date:</span> {new Date(viewRecord.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                    <div><span className="text-muted-foreground">Mode:</span> {viewRecord.paymentMode}</div>
                    <div><span className="text-muted-foreground">Receipt No:</span> {viewRecord.receiptNo}</div>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRecord(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!receiptRecord} onOpenChange={(open) => { if (!open) setReceiptRecord(null); }}>
        <DialogContent className="fee-receipt-dialog sm:max-w-lg"><DialogHeader><DialogTitle>Payment Receipt</DialogTitle><DialogDescription>Payment recorded successfully</DialogDescription></DialogHeader>{receiptRecord && <div className="space-y-2 rounded-lg border bg-white p-4 text-sm"><p className="text-lg font-bold">Dhawan Institute</p><p>Receipt: {receiptRecord.receiptNo}</p><p>Date: {receiptRecord.paymentDate}</p><p>Student: {receiptRecord.studentName} ({receiptRecord.studentId})</p><p>Batch: {batches.find((batch) => batch.classNumber === receiptRecord.class)?.name || receiptRecord.class}</p><p>Payment mode: {receiptRecord.paymentMode}</p><p>Amount received: {formatINR(receiptAmount)} · Total paid: {formatINR(receiptRecord.paid)}</p><p>Pending balance: {formatINR(receiptRecord.due)}</p></div>}<DialogFooter><Button onClick={() => window.print()}>Print Receipt</Button></DialogFooter></DialogContent>
      </Dialog>

      {/* COLLECT FEE FORM DIALOG */}
      <Dialog open={showCollectForm} onOpenChange={(open) => { if (!open) { setShowCollectForm(false); resetCollectForm(); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>Record a fee payment from a student</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Select Batch</Label><Select value={collectBatch} onValueChange={(value) => { setCollectBatch(value || ''); setCollectStudent(''); setStudentSearch(''); }}><SelectTrigger className="w-full"><SelectValue placeholder="Choose batch" /></SelectTrigger><SelectContent>{batches.map((batch) => <SelectItem key={batch.id} value={String(batch.classNumber)}>{batch.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5">
              <Label>Search Student</Label>
              <Input
                placeholder="Type name or student ID..."
                value={studentSearch}
                onChange={(e) => { setStudentSearch(e.target.value); setCollectStudent(''); }}
              />
              {collectBatch && studentSearch && !collectStudent && (
                <div className="border rounded-md max-h-32 overflow-y-auto">
                  {filteredStudents.slice(0, 6).map((s) => (
                    <button
                      key={s.id}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted flex justify-between"
                      onClick={() => {
                        setCollectStudent(s.id);
                        setStudentSearch(s.name);
                        const rec = feeRecords.find((r) => r.studentId === s.id);
                        if (rec) setCollectAmount(String(rec.due));
                      }}
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="text-muted-foreground">{s.id} | {s.class}-{s.section}</span>
                    </button>
                  ))}
                  {filteredStudents.length === 0 && (
                    <p className="px-3 py-2 text-sm text-muted-foreground">No students found</p>
                  )}
                </div>
              )}
              {collectStudent && (
                <div className="rounded-lg border bg-blue-50 p-3 text-sm"><p className="font-semibold">{students.find((s) => s.id === collectStudent)?.name}</p><p>Student ID: {collectStudent}</p><p>Total: {formatINR(ledger.find((row) => row.student.id === collectStudent)?.total ?? 0)} · Paid: {formatINR(ledger.find((row) => row.student.id === collectStudent)?.paid ?? 0)} · Pending: {formatINR(ledger.find((row) => row.student.id === collectStudent)?.due ?? 0)}</p></div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fee-amount">Fee Amount</Label>
              <Input id="fee-amount" type="number" placeholder="Enter amount" value={collectAmount} onChange={(e) => setCollectAmount(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label>Payment Mode</Label>
              <Select value={collectMode} onValueChange={(v) => v && setCollectMode(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Card">Card</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="Online">Online Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fee-ref">Reference / Transaction Number</Label>
              <Input id="fee-ref" placeholder="Transaction ID or cheque no." value={collectRef} onChange={(e) => setCollectRef(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fee-remarks">Remarks</Label>
              <Input id="fee-remarks" placeholder="Optional remarks" value={collectRemarks} onChange={(e) => setCollectRemarks(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCollectForm(false); resetCollectForm(); }}>Cancel</Button>
            <Button onClick={handleCollectFee}>Collect Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
