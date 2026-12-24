'use client';

import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useFinanceStore } from '@/lib/stores/finance-store';
import { downloadCsv, downloadJSON } from '@/lib/export';
import { formatINR } from '@/lib/selectors';
import {
  IndianRupee, Shield, FileText, Wallet, Download, Send, Eye, School,
  Phone, MapPin, Calendar, Building2,
} from 'lucide-react';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface SalaryEntry {
  name: string;
  employeeId: string;
  designation: string;
  department: string;
  gross: number;
  basic: number;
  hra: number;
  da: number;
  conveyance: number;
  medical: number;
  epf: number;
  tds: number;
  profTax: number;
  net: number;
  status: 'Processed' | 'Pending';
  joiningDate: string;
  qualification: string;
  phone: string;
  email: string;
  bankAccount: string;
  panRef: string;
}

export default function PayrollPage() {
  const teachers = useTeachersStore((s) => s.teachers);
  const addPayrollRun = useFinanceStore((s) => s.addPayrollRun);
  const [selectedMonth, setSelectedMonth] = useState('March');
  const [slipOpen, setSlipOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<SalaryEntry | null>(null);

  const salaryData: SalaryEntry[] = useMemo(() => {
    return teachers.slice(0, 12).map((t, idx) => {
      const basic = Math.round(t.salary * 0.5);
      const hra = Math.round(t.salary * 0.2);
      const da = Math.round(t.salary * 0.15);
      const conveyance = 1600;
      const medical = 1250;
      const grossEarnings = basic + hra + da + conveyance + medical;
      const epf = Math.round(basic * 0.12);
      const tds = Math.round(t.salary * 0.05);
      const profTax = 200;
      const totalDeductions = epf + tds + profTax;
      const net = grossEarnings - totalDeductions;
      return {
        name: t.name,
        employeeId: t.employeeId,
        designation: t.designation,
        department: t.department,
        gross: t.salary,
        basic,
        hra,
        da,
        conveyance,
        medical,
        epf,
        tds,
        profTax,
        net,
        status: (idx < 9 ? 'Processed' : 'Pending') as 'Processed' | 'Pending',
        joiningDate: t.joiningDate,
        qualification: t.qualification,
        phone: t.phone,
        email: t.email,
        bankAccount: `XXXX-XXXX-${(4000 + idx * 111).toString().slice(0, 4)}`,
        panRef: `XXXXX${(1000 + idx * 111).toString().slice(0, 4)}X`,
      };
    });
  }, [teachers]);

  const totals = useMemo(() => {
    return salaryData.reduce(
      (acc, s) => ({
        basic: acc.basic + s.basic,
        hra: acc.hra + s.hra,
        da: acc.da + s.da,
        epf: acc.epf + s.epf,
        tds: acc.tds + s.tds,
        net: acc.net + s.net,
        gross: acc.gross + s.gross,
      }),
      { basic: 0, hra: 0, da: 0, epf: 0, tds: 0, net: 0, gross: 0 }
    );
  }, [salaryData]);

  const handleViewSlip = (employee: SalaryEntry) => {
    setSelectedEmployee(employee);
    setSlipOpen(true);
  };

  const handleProcessPayroll = () => {
    const run = addPayrollRun({
      month: selectedMonth,
      year: 2026,
      employeeCount: salaryData.length,
      totalNet: totals.net,
      status: 'Processed',
    });
    toast.success(`Payroll processed for ${selectedMonth} 2026 (${run.id})`);
  };

  const handleDownloadSlips = () => {
    downloadCsv(
      `salary-slips-${selectedMonth.toLowerCase()}-2026.csv`,
      salaryData.map((s) => ({
        employeeId: s.employeeId,
        name: s.name,
        designation: s.designation,
        department: s.department,
        basic: s.basic,
        hra: s.hra,
        da: s.da,
        epf: s.epf,
        tds: s.tds,
        net: s.net,
        status: s.status,
      }))
    );
    toast.success('Salary slips downloaded');
  };

  const processedCount = salaryData.filter((s) => s.status === 'Processed').length;
  const pendingCount = salaryData.filter((s) => s.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Payroll Management</h2>
          <p className="text-muted-foreground">Staff salary processing and management</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleDownloadSlips}>
            <Download className="h-4 w-4 mr-2" />
            Download Salary Slips
          </Button>
          <Button onClick={handleProcessPayroll}>
            <Send className="h-4 w-4 mr-2" />
            Process Payroll
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Salary"
          value={formatINR(totals.gross)}
          change={`${salaryData.length} employees`}
          changeType="neutral"
          icon={IndianRupee}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="EPF Contribution"
          value={formatINR(totals.epf)}
          change="12% of basic"
          changeType="neutral"
          icon={Shield}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="TDS Deduction"
          value={formatINR(totals.tds)}
          change="5% of gross"
          changeType="neutral"
          icon={FileText}
          iconColor="text-orange-600"
          iconBg="bg-orange-100"
        />
        <StatCard
          title="Net Payable"
          value={formatINR(totals.net)}
          change="After all deductions"
          changeType="positive"
          icon={Wallet}
          iconColor="text-purple-600"
          iconBg="bg-purple-100"
        />
      </div>

      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-4">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Payroll Month:</span>
            <Select value={selectedMonth} onValueChange={(v) => v && setSelectedMonth(v)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m} 2026
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="ml-auto flex items-center gap-3">
              <Badge variant="secondary" className="bg-green-50 text-green-700">
                {processedCount} Processed
              </Badge>
              <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                {pendingCount} Pending
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Salary Details &mdash; {selectedMonth} 2026
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead className="text-right">Basic</TableHead>
                  <TableHead className="text-right">HRA</TableHead>
                  <TableHead className="text-right">DA</TableHead>
                  <TableHead className="text-right text-red-600">EPF</TableHead>
                  <TableHead className="text-right text-red-600">TDS</TableHead>
                  <TableHead className="text-right">Net Salary</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salaryData.map((s) => (
                  <TableRow key={s.employeeId} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{s.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{s.employeeId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{s.designation}</p>
                        <p className="text-xs text-muted-foreground">{s.department}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm">{formatINR(s.basic)}</TableCell>
                    <TableCell className="text-right text-sm">{formatINR(s.hra)}</TableCell>
                    <TableCell className="text-right text-sm">{formatINR(s.da)}</TableCell>
                    <TableCell className="text-right text-sm text-red-600">{formatINR(s.epf)}</TableCell>
                    <TableCell className="text-right text-sm text-red-600">{formatINR(s.tds)}</TableCell>
                    <TableCell className="text-right font-semibold text-sm">{formatINR(s.net)}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={s.status === 'Processed' ? 'default' : 'secondary'}
                        className={
                          s.status === 'Processed'
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                        }
                      >
                        {s.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewSlip(s)}
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        View Slip
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <tfoot>
                <tr className="border-t-2 font-semibold text-sm">
                  <td className="py-3 px-4" colSpan={2}>
                    Total ({salaryData.length} employees shown)
                  </td>
                  <td className="py-3 px-4 text-right">{formatINR(totals.basic)}</td>
                  <td className="py-3 px-4 text-right">{formatINR(totals.hra)}</td>
                  <td className="py-3 px-4 text-right">{formatINR(totals.da)}</td>
                  <td className="py-3 px-4 text-right text-red-600">{formatINR(totals.epf)}</td>
                  <td className="py-3 px-4 text-right text-red-600">{formatINR(totals.tds)}</td>
                  <td className="py-3 px-4 text-right font-bold">{formatINR(totals.net)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={slipOpen} onOpenChange={setSlipOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Salary Slip - {selectedMonth} 2026</DialogTitle>
            <DialogDescription>
              {selectedEmployee?.name} ({selectedEmployee?.employeeId})
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4 py-2">
              <div className="text-center border-b-2 border-black pb-3">
                <div className="flex items-center justify-center gap-3 mb-1">
                  <School className="h-8 w-8 text-blue-700" />
                  <div>
                    <h3 className="text-lg font-bold text-blue-900">Dhawan Institute</h3>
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
                <p className="text-sm font-semibold mt-2 text-blue-800">
                  SALARY SLIP &mdash; {selectedMonth.toUpperCase()} 2026
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-sm bg-muted/30 p-3 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Employee Name:</span>
                  <span className="font-medium">{selectedEmployee.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Employee ID:</span>
                  <span className="font-mono">{selectedEmployee.employeeId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Designation:</span>
                  <span className="font-medium">{selectedEmployee.designation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department:</span>
                  <span className="font-medium">{selectedEmployee.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date of Joining:</span>
                  <span className="font-medium">
                    {new Date(selectedEmployee.joiningDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bank A/C:</span>
                  <span className="font-mono">{selectedEmployee.bankAccount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">PAN:</span>
                  <span className="font-mono">{selectedEmployee.panRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Mode:</span>
                  <span className="font-medium">Bank Transfer (NEFT)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-green-50 px-3 py-2 font-semibold text-sm text-green-800 border-b">
                    Earnings
                  </div>
                  <div className="p-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Basic Salary</span>
                      <span className="font-medium">{formatINR(selectedEmployee.basic)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>House Rent Allowance</span>
                      <span className="font-medium">{formatINR(selectedEmployee.hra)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Dearness Allowance</span>
                      <span className="font-medium">{formatINR(selectedEmployee.da)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conveyance Allowance</span>
                      <span className="font-medium">{formatINR(selectedEmployee.conveyance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Medical Allowance</span>
                      <span className="font-medium">{formatINR(selectedEmployee.medical)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 font-bold">
                      <span>Total Earnings</span>
                      <span className="text-green-700">
                        {formatINR(
                          selectedEmployee.basic +
                            selectedEmployee.hra +
                            selectedEmployee.da +
                            selectedEmployee.conveyance +
                            selectedEmployee.medical
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-red-50 px-3 py-2 font-semibold text-sm text-red-800 border-b">
                    Deductions
                  </div>
                  <div className="p-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Provident Fund (EPF)</span>
                      <span className="font-medium">{formatINR(selectedEmployee.epf)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax Deducted at Source</span>
                      <span className="font-medium">{formatINR(selectedEmployee.tds)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Professional Tax</span>
                      <span className="font-medium">{formatINR(selectedEmployee.profTax)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 font-bold">
                      <span>Total Deductions</span>
                      <span className="text-red-700">
                        {formatINR(selectedEmployee.epf + selectedEmployee.tds + selectedEmployee.profTax)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-sm text-blue-600 font-medium">Net Salary Payable</p>
                <p className="text-3xl font-bold text-blue-800">{formatINR(selectedEmployee.net)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Credited via NEFT to A/C {selectedEmployee.bankAccount}
                </p>
              </div>

              <div className="flex justify-between items-end pt-2 border-t text-xs text-muted-foreground">
                <div>
                  <p>This is a computer-generated salary slip.</p>
                  <p>No signature required.</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm text-foreground">Authorized Signatory</p>
                  <p>Finance & Accounts</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSlipOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                if (!selectedEmployee) return;
                downloadJSON(`salary-slip-${selectedEmployee.employeeId}-${selectedMonth}.json`, {
                  month: selectedMonth,
                  year: 2026,
                  ...selectedEmployee,
                });
                toast.success(`Salary slip downloaded for ${selectedEmployee.name}`);
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
