'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useFinanceStore } from '@/lib/stores/finance-store';
import { downloadCsv } from '@/lib/export';
import { formatINR } from '@/lib/selectors';
import { todayISO } from '@/lib/ids';
import type { Expense } from '@/data/expenses';
import {
  IndianRupee,
  Zap,
  Wrench,
  MoreHorizontal,
  Plus,
  Download,
  Receipt,
} from 'lucide-react';

const categoryColors: Record<string, string> = {
  Utilities: 'bg-yellow-100 text-yellow-800',
  Maintenance: 'bg-blue-100 text-blue-800',
  Supplies: 'bg-green-100 text-green-800',
  Transport: 'bg-purple-100 text-purple-800',
  Events: 'bg-pink-100 text-pink-800',
  Other: 'bg-gray-100 text-gray-800',
};

const expenseCategories: Expense['category'][] = [
  'Utilities',
  'Maintenance',
  'Supplies',
  'Transport',
  'Events',
  'Other',
];

export default function ExpensesPage() {
  const expenses = useFinanceStore((s) => s.expenses);
  const addExpense = useFinanceStore((s) => s.addExpense);
  const updateExpense = useFinanceStore((s) => s.updateExpense);

  const [addOpen, setAddOpen] = useState(false);
  const [viewExpense, setViewExpense] = useState<Expense | null>(null);
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState<Expense['category']>('Utilities');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [vendor, setVendor] = useState('');
  const [status, setStatus] = useState<Expense['status']>('Paid');

  const totals = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const utilities = expenses.filter((e) => e.category === 'Utilities').reduce((s, e) => s + e.amount, 0);
    const maintenance = expenses.filter((e) => e.category === 'Maintenance').reduce((s, e) => s + e.amount, 0);
    const others = total - utilities - maintenance;
    return { total, utilities, maintenance, others };
  }, [expenses]);

  const resetAddForm = () => {
    setDate(todayISO());
    setCategory('Utilities');
    setDescription('');
    setAmount('');
    setVendor('');
    setStatus('Paid');
  };

  const handleAdd = () => {
    if (!description.trim() || !vendor.trim() || !amount) {
      toast.error('Enter description, vendor, and amount');
      return;
    }
    const item = addExpense({
      date,
      category,
      description: description.trim(),
      amount: Number(amount) || 0,
      vendor: vendor.trim(),
      status,
    });
    toast.success(`Expense added (${item.id})`);
    resetAddForm();
    setAddOpen(false);
  };

  const handleExport = () => {
    downloadCsv(
      'expenses.csv',
      expenses.map((e) => ({
        id: e.id,
        date: e.date,
        category: e.category,
        description: e.description,
        amount: e.amount,
        vendor: e.vendor,
        status: e.status,
      }))
    );
    toast.success('Expense report downloaded');
  };

  const markPaid = (exp: Expense) => {
    if (exp.status === 'Paid') return;
    updateExpense(exp.id, { status: 'Paid' });
    toast.success(`${exp.id} marked as paid`);
    setViewExpense({ ...exp, status: 'Paid' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Expense Management</h2>
          <p className="text-muted-foreground">Track and manage coaching centre expenses</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => { resetAddForm(); setAddOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={formatINR(totals.total)}
          change="All records"
          changeType="neutral"
          icon={IndianRupee}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
        <StatCard
          title="Utilities"
          value={formatINR(totals.utilities)}
          change={totals.total ? `${Math.round((totals.utilities / totals.total) * 100)}% of total` : '0% of total'}
          changeType="neutral"
          icon={Zap}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-100"
        />
        <StatCard
          title="Maintenance"
          value={formatINR(totals.maintenance)}
          change={totals.total ? `${Math.round((totals.maintenance / totals.total) * 100)}% of total` : '0% of total'}
          changeType="neutral"
          icon={Wrench}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Others"
          value={formatINR(totals.others)}
          change={totals.total ? `${Math.round((totals.others / totals.total) * 100)}% of total` : '0% of total'}
          changeType="neutral"
          icon={MoreHorizontal}
          iconColor="text-purple-600"
          iconBg="bg-purple-100"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Expense Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Category</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Description</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Vendor</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="py-2 text-muted-foreground">{exp.date}</td>
                    <td className="py-2">
                      <Badge variant="secondary" className={`text-xs ${categoryColors[exp.category] || ''}`}>
                        {exp.category}
                      </Badge>
                    </td>
                    <td className="py-2">{exp.description}</td>
                    <td className="py-2 text-right font-medium">{formatINR(exp.amount)}</td>
                    <td className="py-2 text-muted-foreground">{exp.vendor}</td>
                    <td className="py-2">
                      <Badge variant={exp.status === 'Paid' ? 'default' : 'destructive'} className="text-xs">
                        {exp.status}
                      </Badge>
                    </td>
                    <td className="py-2 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setViewExpense(exp)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-semibold">
                  <td className="py-2" colSpan={3}>Total</td>
                  <td className="py-2 text-right">{formatINR(expenses.reduce((s, e) => s + e.amount, 0))}</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
            <DialogDescription>Record a new coaching centre expense</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(v as Expense['category'])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Amount</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Vendor</Label>
              <Input value={vendor} onChange={(e) => setVendor(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => v && setStatus(v as Expense['status'])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewExpense} onOpenChange={(open) => { if (!open) setViewExpense(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{viewExpense?.id}</DialogTitle>
            <DialogDescription>{viewExpense?.description}</DialogDescription>
          </DialogHeader>
          {viewExpense && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{viewExpense.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span>{viewExpense.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vendor</span>
                <span>{viewExpense.vendor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{formatINR(viewExpense.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span>{viewExpense.status}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewExpense(null)}>Close</Button>
            {viewExpense && viewExpense.status === 'Pending' && (
              <Button onClick={() => markPaid(viewExpense)}>Mark Paid</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
