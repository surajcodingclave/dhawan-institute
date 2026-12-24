'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useFeesStore } from '@/lib/stores/fees-store';
import { downloadJSON } from '@/lib/export';
import { formatINR } from '@/lib/selectors';
import type { FeeRecord } from '@/data/fees';
import {
  Search,
  Receipt,
  Printer,
  Eye,
  Copy,
  FileText,
} from 'lucide-react';

export default function ReceiptsPage() {
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const [search, setSearch] = useState('');
  const [viewRecord, setViewRecord] = useState<FeeRecord | null>(null);

  const paidRecords = useMemo(
    () =>
      feeRecords
        .filter((r) => r.status === 'Paid' && r.receiptNo)
        .sort((a, b) => (b.paymentDate ?? '') > (a.paymentDate ?? '') ? 1 : -1),
    [feeRecords]
  );

  const filtered = search.trim()
    ? paidRecords.filter(
        (r) =>
          r.studentName.toLowerCase().includes(search.toLowerCase()) ||
          r.receiptNo?.toLowerCase().includes(search.toLowerCase()) ||
          r.studentId.toLowerCase().includes(search.toLowerCase())
      )
    : paidRecords;

  const previewReceipt = viewRecord ?? paidRecords[0];

  const downloadReceipt = (r: FeeRecord, duplicate = false) => {
    downloadJSON(`${duplicate ? 'duplicate-' : ''}receipt-${r.receiptNo ?? r.id}.json`, {
      receiptNo: r.receiptNo,
      duplicate,
      studentName: r.studentName,
      studentId: r.studentId,
      class: `${r.class}-${r.section}`,
      feeType: r.feeType,
      amount: r.amount,
      paid: r.paid,
      paymentDate: r.paymentDate,
      paymentMode: r.paymentMode,
      billingMonth: r.billingMonth,
    });
    toast.success(duplicate ? 'Duplicate receipt downloaded' : 'Receipt downloaded');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Fee Receipts</h2>
        <p className="text-muted-foreground">View, print, and manage fee receipts</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by Receipt No., Student Name, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Recent Receipts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-muted-foreground">Receipt No</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Student</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Class</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Amount</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Date</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Mode</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-2 font-mono text-xs">{r.receiptNo}</td>
                        <td className="py-2 font-medium">{r.studentName}</td>
                        <td className="py-2">{r.class}-{r.section}</td>
                        <td className="py-2 text-right font-medium">{formatINR(r.paid)}</td>
                        <td className="py-2 text-muted-foreground">{r.paymentDate}</td>
                        <td className="py-2">
                          <Badge variant="secondary" className="text-xs">{r.paymentMode}</Badge>
                        </td>
                        <td className="py-2 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setViewRecord(r)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => downloadReceipt(r)}
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => downloadReceipt(r, true)}
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Receipt Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {previewReceipt && (
                <div className="border rounded-lg p-4 space-y-4">
                  <div className="text-center border-b pb-3">
                    <h3 className="font-bold text-lg">EduClave School</h3>
                    <p className="text-xs text-muted-foreground">Gomti Nagar, Lucknow - 226010</p>
                    <p className="text-xs text-muted-foreground">Ph: 0522-XXXXXXX</p>
                    <Badge variant="secondary" className="mt-2">FEE RECEIPT</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Receipt No</p>
                      <p className="font-medium">{previewReceipt.receiptNo}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Date</p>
                      <p className="font-medium">{previewReceipt.paymentDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Student</p>
                      <p className="font-medium">{previewReceipt.studentName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Class</p>
                      <p className="font-medium">{previewReceipt.class}-{previewReceipt.section}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Student ID</p>
                      <p className="font-medium">{previewReceipt.studentId}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Fee Type</p>
                      <p className="font-medium">{previewReceipt.feeType}</p>
                    </div>
                  </div>

                  <div className="border-t border-b py-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fee Amount</span>
                      <span>{formatINR(previewReceipt.amount)}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Amount Paid</span>
                      <span className="text-green-600">{formatINR(previewReceipt.paid)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Payment Mode</span>
                      <span>{previewReceipt.paymentMode}</span>
                    </div>
                  </div>

                  <div className="text-center text-xs text-muted-foreground">
                    <p>This is a computer-generated receipt.</p>
                    <p>No signature required.</p>
                  </div>

                  <Button
                    className="w-full"
                    size="sm"
                    onClick={() => downloadReceipt(previewReceipt)}
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Print Receipt
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={!!viewRecord} onOpenChange={(open) => { if (!open) setViewRecord(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Receipt {viewRecord?.receiptNo}</DialogTitle>
            <DialogDescription>
              {viewRecord?.studentName} · {viewRecord?.class}-{viewRecord?.section}
            </DialogDescription>
          </DialogHeader>
          {viewRecord && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount paid</span>
                <span className="font-medium">{formatINR(viewRecord.paid)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{viewRecord.paymentDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mode</span>
                <span>{viewRecord.paymentMode}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRecord(null)}>Close</Button>
            {viewRecord && (
              <Button onClick={() => downloadReceipt(viewRecord)}>
                <Printer className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
