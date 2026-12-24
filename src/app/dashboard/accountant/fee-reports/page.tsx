'use client';

import { useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { downloadCsv } from '@/lib/export';
import { familyFeeSummary, formatINR } from '@/lib/selectors';
import { getSiblingOrderLabel } from '@/data/families';
import { CURRENT_BILLING_MONTH } from '@/data/fees';
import {
  FileText,
  Download,
  AlertCircle,
  CreditCard,
  BarChart3,
  Users,
  Gift,
} from 'lucide-react';

const modeColors: Record<string, string> = {
  Cash: 'bg-green-500',
  Online: 'bg-blue-500',
  UPI: 'bg-purple-500',
  Cheque: 'bg-orange-500',
};

export default function FeeReportsPage() {
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const families = useFamiliesStore((s) => s.families);
  const students = useStudentsStore((s) => s.students);
  const sendMessage = useMessagesStore((s) => s.sendMessage);

  const classWiseSummary = useMemo(
    () =>
      feeStructure.map((fs) => {
        const classRecords = feeRecords.filter((r) => r.class === fs.class);
        const totalFee = classRecords.reduce((s, r) => s + r.amount, 0);
        const collected = classRecords.reduce((s, r) => s + r.paid, 0);
        const pending = classRecords.reduce((s, r) => s + r.due, 0);
        const percent = totalFee > 0 ? Math.round((collected / totalFee) * 100) : 0;
        return { class: fs.class, totalFee, collected, pending, percent };
      }),
    [feeStructure, feeRecords]
  );

  const defaulters = feeRecords.filter((r) => r.status === 'Pending' || r.status === 'Partial');

  const dateWiseData = useMemo(() => {
    const dateWise = feeRecords
      .filter((r) => r.paymentDate)
      .reduce<Record<string, { date: string; count: number; total: number }>>((acc, r) => {
        const d = r.paymentDate!;
        if (!acc[d]) acc[d] = { date: d, count: 0, total: 0 };
        acc[d].count++;
        acc[d].total += r.paid;
        return acc;
      }, {});
    return Object.values(dateWise).sort((a, b) => (b.date > a.date ? 1 : -1));
  }, [feeRecords]);

  const modeWiseData = useMemo(() => {
    const modeWise = feeRecords
      .filter((r) => r.paymentMode)
      .reduce<Record<string, { mode: string; count: number; total: number }>>((acc, r) => {
        const m = r.paymentMode!;
        if (!acc[m]) acc[m] = { mode: m, count: 0, total: 0 };
        acc[m].count++;
        acc[m].total += r.paid;
        return acc;
      }, {});
    return Object.values(modeWise);
  }, [feeRecords]);

  const handleExport = () => {
    downloadCsv(
      'fee-reports.csv',
      feeRecords.map((r) => ({
        id: r.id,
        studentId: r.studentId,
        studentName: r.studentName,
        class: r.class,
        section: r.section,
        amount: r.amount,
        paid: r.paid,
        due: r.due,
        status: r.status,
        paymentDate: r.paymentDate ?? '',
        paymentMode: r.paymentMode ?? '',
        receiptNo: r.receiptNo ?? '',
      }))
    );
    toast.success('Fee report downloaded');
  };

  const sendReminder = (name: string, due: number) => {
    sendMessage({
      to: name,
      recipient: name,
      recipientCount: 1,
      subject: 'Fee payment reminder',
      body: `Dear Parent, this is a reminder regarding the pending fee of ${formatINR(due)} for ${name}.`,
      channel: 'SMS',
      senderRole: 'accountant',
    });
    toast.success(`Reminder sent to ${name}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Fee Reports</h2>
          <p className="text-muted-foreground">Comprehensive fee analysis and reports</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <Tabs defaultValue="classwise">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="classwise">Class-wise</TabsTrigger>
          <TabsTrigger value="siblings">Sibling / Family</TabsTrigger>
          <TabsTrigger value="datewise">Date-wise</TabsTrigger>
          <TabsTrigger value="defaulters">Defaulters</TabsTrigger>
          <TabsTrigger value="modewise">Mode-wise</TabsTrigger>
        </TabsList>

        <TabsContent value="classwise">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Class-wise Fee Collection Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-muted-foreground">Class</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Total Fee</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Collected</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Pending</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classWiseSummary.map((c) => (
                      <tr key={c.class} className="border-b last:border-0">
                        <td className="py-2 font-medium">Class {c.class}</td>
                        <td className="py-2 text-right">{formatINR(c.totalFee)}</td>
                        <td className="py-2 text-right text-green-600">{formatINR(c.collected)}</td>
                        <td className="py-2 text-right text-red-600">{formatINR(c.pending)}</td>
                        <td className="py-2 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 bg-muted rounded-full h-2">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${c.percent}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium w-8">{c.percent}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="siblings">
          <SiblingFeeReport families={families} students={students} feeRecords={feeRecords} />
        </TabsContent>

        <TabsContent value="datewise">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Date-wise Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-muted-foreground">Date</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Transactions</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Total Collected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dateWiseData.map((d) => (
                      <tr key={d.date} className="border-b last:border-0">
                        <td className="py-2">{d.date}</td>
                        <td className="py-2 text-right">{d.count}</td>
                        <td className="py-2 text-right font-medium">{formatINR(d.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="defaulters">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                Fee Defaulters ({defaulters.length} students)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-muted-foreground">Student</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Class</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Total Fee</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Paid</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Due</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {defaulters.map((d) => (
                      <tr key={d.id} className="border-b last:border-0">
                        <td className="py-2 font-medium">{d.studentName}</td>
                        <td className="py-2">{d.class}-{d.section}</td>
                        <td className="py-2 text-right">{formatINR(d.amount)}</td>
                        <td className="py-2 text-right text-green-600">{formatINR(d.paid)}</td>
                        <td className="py-2 text-right text-red-600 font-medium">{formatINR(d.due)}</td>
                        <td className="py-2">
                          <Badge variant={d.status === 'Partial' ? 'secondary' : 'destructive'} className="text-xs">
                            {d.status}
                          </Badge>
                        </td>
                        <td className="py-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => sendReminder(d.studentName, d.due)}
                          >
                            Remind
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="modewise">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payment Mode Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {modeWiseData.map((m) => (
                  <Card key={m.mode}>
                    <CardContent className="pt-4 pb-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${modeColors[m.mode] || 'bg-gray-500'}`} />
                        <div>
                          <p className="text-sm font-medium">{m.mode}</p>
                          <p className="text-lg font-bold">{formatINR(m.total)}</p>
                          <p className="text-xs text-muted-foreground">{m.count} transactions</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium text-muted-foreground">Mode</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Transactions</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Total Amount</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const totalAll = modeWiseData.reduce((s, m) => s + m.total, 0);
                      return modeWiseData.map((m) => (
                        <tr key={m.mode} className="border-b last:border-0">
                          <td className="py-2 font-medium flex items-center gap-2">
                            <div className={`h-2.5 w-2.5 rounded-full ${modeColors[m.mode] || 'bg-gray-500'}`} />
                            {m.mode}
                          </td>
                          <td className="py-2 text-right">{m.count}</td>
                          <td className="py-2 text-right font-medium">{formatINR(m.total)}</td>
                          <td className="py-2 text-right">{totalAll > 0 ? Math.round((m.total / totalAll) * 100) : 0}%</td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SiblingFeeReport({
  families,
  students,
  feeRecords,
}: {
  families: ReturnType<typeof useFamiliesStore.getState>['families'];
  students: ReturnType<typeof useStudentsStore.getState>['students'];
  feeRecords: ReturnType<typeof useFeesStore.getState>['feeRecords'];
}) {
  const familySummaries = families.map((f) => familyFeeSummary(f, students, feeRecords)).filter((s) => s.childCount >= 2);
  const multiChildFamilyCount = familySummaries.length;
  const totalConcessionMonthly = familySummaries.reduce((s, x) => s + x.totalDiscount, 0);
  const totalFamilyDue = familySummaries.reduce((s, x) => s + x.due, 0);

  const concessionByOrder = [2, 3, 4].map((order) => {
    const rows = feeRecords.filter((r) => r.siblingOrder === order && r.concessionType === 'Sibling');
    return {
      order,
      label: getSiblingOrderLabel(order),
      students: rows.length,
      concession: rows.reduce((s, r) => s + r.discountAmount, 0),
      net: rows.reduce((s, r) => s + r.amount, 0),
    };
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-4 pb-4 px-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sibling Families</p>
              <p className="text-xl font-bold">{multiChildFamilyCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 px-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Gift className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Concession This Month</p>
              <p className="text-xl font-bold text-emerald-600">{formatINR(totalConcessionMonthly)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 px-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Family Dues Outstanding</p>
              <p className="text-xl font-bold text-red-600">{formatINR(totalFamilyDue)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Concession by Sibling Order (This Month)</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 font-medium text-muted-foreground">Sibling Order</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Students</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Concession</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Net Fee</th>
              </tr>
            </thead>
            <tbody>
              {concessionByOrder.map((r) => (
                <tr key={r.order} className="border-b last:border-0">
                  <td className="py-2 font-medium">{r.label}</td>
                  <td className="py-2 text-right">{r.students}</td>
                  <td className="py-2 text-right text-emerald-600">{formatINR(r.concession)}</td>
                  <td className="py-2 text-right">{formatINR(r.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Family-wise Fee Summary — {CURRENT_BILLING_MONTH}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-muted-foreground">Family</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Children</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Gross</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Concession</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Collected</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Due</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {familySummaries.map((f) => (
                  <tr key={f.family.id} className="border-b last:border-0">
                    <td className="py-2 font-medium">{f.family.primaryContact}</td>
                    <td className="py-2">{f.childCount}</td>
                    <td className="py-2 text-right">{formatINR(f.grossAmount)}</td>
                    <td className="py-2 text-right text-emerald-600">{formatINR(f.totalDiscount)}</td>
                    <td className="py-2 text-right text-green-600">{formatINR(f.paid)}</td>
                    <td className="py-2 text-right text-red-600">{formatINR(f.due)}</td>
                    <td className="py-2">
                      <Badge
                        variant={f.status === 'Pending' ? 'destructive' : 'secondary'}
                        className={
                          f.status === 'Paid'
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : f.status === 'Partial'
                              ? 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                              : undefined
                        }
                      >
                        {f.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
