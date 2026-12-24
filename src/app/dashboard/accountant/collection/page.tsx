'use client';

import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { downloadJSON } from '@/lib/export';
import { formatINR } from '@/lib/selectors';
import type { Student } from '@/data/students';
import type { FeeRecord } from '@/data/fees';
import { CURRENT_BILLING_MONTH } from '@/data/fees';
import {
  Search, User, IndianRupee, Printer, CreditCard, Receipt, School, Phone, MapPin,
} from 'lucide-react';

type PayMode = NonNullable<FeeRecord['paymentMode']>;

function toPayMode(mode: string): PayMode {
  if (mode === 'Cash' || mode === 'Online' || mode === 'Cheque' || mode === 'UPI') return mode;
  return 'Online';
}

export default function FeeCollectionPage() {
  const students = useStudentsStore((s) => s.students);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const collectFee = useFeesStore((s) => s.collectFee);

  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [remarks, setRemarks] = useState('');
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<FeeRecord | null>(null);

  const matchedStudents = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        `${s.class}-${s.section}`.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [search, students]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setSearch(student.name);
    const rec = feeRecords.find((r) => r.studentId === student.id);
    if (recordHasDue(rec)) {
      setAmount(String(rec!.due));
    } else {
      const structure = feeStructure.find((f) => f.class === student.class);
      setAmount(String(structure?.monthly ?? 0));
    }
  };

  const record = selectedStudent ? feeRecords.find((r) => r.studentId === selectedStudent.id) : null;
  const structure = selectedStudent ? feeStructure.find((f) => f.class === selectedStudent.class) : null;

  const feeBreakdown = structure
    ? [
        { head: 'Tuition Fee', amount: Math.round(structure.tuitionFee / 12), paid: 0, due: 0 },
        { head: 'Transport Fee', amount: Math.round(structure.transportFee / 12), paid: 0, due: 0 },
        { head: 'Exam Fee', amount: Math.round(structure.examFee / 12), paid: 0, due: 0 },
        { head: 'Sports Fee', amount: Math.round(structure.sportsFee / 12), paid: 0, due: 0 },
        { head: 'Lab Fee', amount: Math.round(structure.labFee / 12), paid: 0, due: 0 },
      ].map((f) => {
        const ratio = record && record.amount > 0 ? record.paid / record.amount : 0;
        const paid = Math.round(f.amount * ratio);
        return { ...f, paid, due: f.amount - paid };
      })
    : [];

  const totalDue = record?.due ?? (structure?.monthly ?? 0);
  const receiptNo = lastReceipt?.receiptNo ?? record?.receiptNo ?? '—';
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const handleCollect = () => {
    if (!selectedStudent) return;
    if (!record) {
      toast.error('No fee record for this student');
      return;
    }
    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    const updated = collectFee(record.id, payAmount, toPayMode(paymentMode));
    if (!updated) {
      toast.error('Could not collect fee');
      return;
    }
    setLastReceipt(updated);
    setReceiptOpen(true);
    toast.success(`Collected ${formatINR(payAmount)} — ${updated.receiptNo ?? updated.id}`);
  };

  const receiptPayload = selectedStudent
    ? {
        receiptNo,
        date: todayFormatted,
        student: selectedStudent.name,
        studentId: selectedStudent.id,
        class: `${selectedStudent.class}-${selectedStudent.section}`,
        father: selectedStudent.fatherName,
        amount: amount ? Number(amount) : totalDue,
        paymentMode,
        reference: reference || 'N/A',
        remarks,
        billingMonth: record?.billingMonth ?? CURRENT_BILLING_MONTH,
      }
    : null;

  const handlePrint = () => {
    if (!receiptPayload) {
      toast.error('Select a student first');
      return;
    }
    downloadJSON(`receipt-${receiptNo}.json`, receiptPayload);
    toast.success('Receipt downloaded');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Fee Collection</h2>
        <p className="text-muted-foreground">Search student and collect monthly fees — {CURRENT_BILLING_MONTH}</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Type student name, ID, or class (e.g., Aarav, STU003, 10-A)..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value.trim()) setSelectedStudent(null);
              }}
              className="pl-9"
            />
            {matchedStudents.length > 0 && !selectedStudent && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg overflow-hidden">
                {matchedStudents.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center justify-between border-b last:border-0"
                    onClick={() => handleSelectStudent(s)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.id} | Class {s.class}-{s.section} | Roll {s.rollNo}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        feeRecords.find((r) => r.studentId === s.id)?.status === 'Paid'
                          ? 'default'
                          : feeRecords.find((r) => r.studentId === s.id)?.status === 'Partial'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {feeRecords.find((r) => r.studentId === s.id)?.status ?? 'N/A'}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedStudent && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Student Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="h-7 w-7 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">{selectedStudent.name}</p>
                      <p className="text-sm text-muted-foreground">{selectedStudent.id}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Class & Section</span>
                      <span className="font-medium">
                        {selectedStudent.class}-{selectedStudent.section}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Roll No</span>
                      <span className="font-medium">{selectedStudent.rollNo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Father&apos;s Name</span>
                      <span className="font-medium">{selectedStudent.fatherName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Phone</span>
                      <span className="font-medium">{selectedStudent.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fee Status</span>
                      <Badge
                        variant={
                          record?.status === 'Paid'
                            ? 'default'
                            : record?.status === 'Partial'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {record?.status ?? 'Pending'}
                      </Badge>
                    </div>
                    {record && (
                      <>
                        <div className="border-t pt-2 mt-2" />
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Billing Month</span>
                          <span className="font-medium">{record.billingMonth}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Due Date</span>
                          <span className="font-medium">
                            {new Date(record.dueDate).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Fee</span>
                          <span className="font-medium">{formatINR(record.amount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Paid</span>
                          <span className="font-medium text-green-600">{formatINR(record.paid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Due</span>
                          <span className="font-bold text-red-600">{formatINR(record.due)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <IndianRupee className="h-4 w-4" />
                  Fee Details (Monthly)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fee Head</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Due</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {feeBreakdown.map((f) => (
                      <TableRow key={f.head}>
                        <TableCell className="font-medium">{f.head}</TableCell>
                        <TableCell className="text-right">{formatINR(f.amount)}</TableCell>
                        <TableCell className="text-right text-green-600">{formatINR(f.paid)}</TableCell>
                        <TableCell className="text-right text-red-600">{formatINR(f.due)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="border-t-2 font-semibold">
                      <TableCell>Total</TableCell>
                      <TableCell className="text-right">{formatINR(structure?.monthly ?? 0)}</TableCell>
                      <TableCell className="text-right text-green-600">{formatINR(record?.paid ?? 0)}</TableCell>
                      <TableCell className="text-right text-red-600 font-bold">{formatINR(record?.due ?? (structure?.monthly ?? 0))}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Collect Payment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Amount to Pay ({'\u20B9'})</Label>
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Mode</Label>
                    <Select value={paymentMode} onValueChange={(v) => v && setPaymentMode(v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Card">Debit/Credit Card</SelectItem>
                        <SelectItem value="Net Banking">Net Banking</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Transaction / Reference No.</Label>
                    <Input
                      placeholder="e.g., UPI: 4082736192"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Remarks</Label>
                    <Input
                      placeholder="Optional remarks..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button className="flex-1" onClick={handleCollect}>
                      <IndianRupee className="h-4 w-4 mr-2" />
                      Collect Fee
                    </Button>
                    <Button variant="outline" onClick={handlePrint}>
                      <Printer className="h-4 w-4 mr-2" />
                      Print Receipt
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Receipt className="h-4 w-4" />
                  Receipt Preview
                </CardTitle>
                <Badge variant="outline">Preview Only</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed rounded-lg p-6 max-w-2xl mx-auto bg-white">
                <div className="text-center border-b-2 border-black pb-4 mb-4">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <School className="h-10 w-10 text-blue-700" />
                    <div>
                      <h3 className="text-xl font-bold text-blue-900">Dhawan Institute</h3>
                      <p className="text-xs text-muted-foreground">
                        Affiliated to CBSE | School Code: 2131456
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      IIT-JEE Coaching Centre
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      +91 522-4000100
                    </span>
                  </div>
                  <p className="text-sm font-semibold mt-2 text-blue-800">FEE RECEIPT</p>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Receipt No:</span>
                    <span className="font-mono font-semibold">{receiptNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="font-medium">{todayFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Student:</span>
                    <span className="font-medium">{selectedStudent.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ID:</span>
                    <span className="font-mono">{selectedStudent.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Class:</span>
                    <span className="font-medium">
                      {selectedStudent.class}-{selectedStudent.section}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Father:</span>
                    <span className="font-medium">{selectedStudent.fatherName}</span>
                  </div>
                </div>

                <table className="w-full text-sm mb-4 border">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="text-left py-2 px-3 border-b font-medium">Fee Head</th>
                      <th className="text-right py-2 px-3 border-b font-medium">Amount ({'\u20B9'})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeBreakdown.map((f) => (
                      <tr key={f.head} className="border-b">
                        <td className="py-1.5 px-3">{f.head}</td>
                        <td className="py-1.5 px-3 text-right">
                          {formatINR(f.due > 0 ? f.due : f.amount)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50 font-bold">
                      <td className="py-2 px-3">Total Amount Paid</td>
                      <td className="py-2 px-3 text-right text-blue-700">
                        {amount ? formatINR(Number(amount)) : formatINR(totalDue)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="grid grid-cols-2 gap-2 text-sm mb-4 p-3 bg-muted/30 rounded">
                  <div>
                    <span className="text-muted-foreground">Payment Mode: </span>
                    <span className="font-medium">{paymentMode}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Reference: </span>
                    <span className="font-mono">{reference || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex justify-between items-end pt-4 border-t text-xs text-muted-foreground">
                  <div>
                    <p>This is a computer-generated receipt.</p>
                    <p>No signature required.</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm text-foreground">Authorized Signatory</p>
                    <p>Accounts Department</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Payment recorded</DialogTitle>
            <DialogDescription>
              {lastReceipt
                ? `${formatINR(lastReceipt.paid)} collected for ${lastReceipt.studentName}`
                : 'Fee collection saved'}
            </DialogDescription>
          </DialogHeader>
          {lastReceipt && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Receipt</span>
                <span className="font-mono">{lastReceipt.receiptNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium">{lastReceipt.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Due remaining</span>
                <span className="font-medium">{formatINR(lastReceipt.due)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptOpen(false)}>Close</Button>
            <Button onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Download
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function recordHasDue(record: FeeRecord | undefined): record is FeeRecord {
  return !!record && record.due > 0;
}
