'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLibraryStore } from '@/lib/stores/library-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { todayISO } from '@/lib/ids';
import {
  BookOpen,
  BookCopy,
  AlertTriangle,
  Users,
  Plus,
  ArrowRightLeft,
  TrendingUp,
  CalendarDays,
  BarChart3,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const CATEGORY_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444'];

const todayDate = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function LibrarianDashboard() {
  const router = useRouter();
  const books = useLibraryStore((s) => s.books);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const students = useStudentsStore((s) => s.students);
  const today = todayISO();

  const totalBooks = books.reduce((s, b) => s + b.copies, 0);
  const issuedToday = issuedBooks.filter((i) => i.issueDate === today).length;
  const overdueCount = issuedBooks.filter(
    (i) => i.status !== 'Returned' && (i.status === 'Overdue' || i.dueDate < today)
  ).length;

  const monthlyIssueTrend = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of issuedBooks) {
      const d = new Date(i.issueDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toLocaleDateString('en-US', { month: 'short' });
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([month, issues]) => ({ month, issues }));
  }, [issuedBooks]);

  const categoryDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of books) {
      counts[b.category] = (counts[b.category] ?? 0) + b.copies;
    }
    const total = Object.values(counts).reduce((s, n) => s + n, 0) || 1;
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value: Math.round((value / total) * 100) }));
  }, [books]);

  const popularBooks = useMemo(() => {
    const map = new Map<string, { title: string; author: string; issues: number }>();
    for (const i of issuedBooks) {
      const book = books.find((b) => b.id === i.bookId);
      const cur = map.get(i.bookId) ?? { title: i.bookTitle, author: book?.author ?? '', issues: 0 };
      cur.issues += 1;
      map.set(i.bookId, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.issues - a.issues).slice(0, 5);
  }, [issuedBooks, books]);

  const maxIssues = Math.max(1, ...popularBooks.map((b) => b.issues));

  const todayTransactions = useMemo(() => {
    const todays = issuedBooks.filter((t) => t.issueDate === today || t.returnDate === today);
    return (todays.length > 0 ? todays : issuedBooks).slice(0, 6);
  }, [issuedBooks, today]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Library Dashboard</h1>
          <p className="text-muted-foreground text-sm">{todayDate}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>Academic Year 2025-26</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 p-5 shadow-lg shadow-blue-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{totalBooks.toLocaleString('en-IN')}</p>
          <p className="text-sm text-white/80 mt-1">Total Books</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-green-500 to-green-700 p-5 shadow-lg shadow-green-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <BookCopy className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{issuedToday}</p>
          <p className="text-sm text-white/80 mt-1">Issued Today</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-red-500 to-red-700 p-5 shadow-lg shadow-red-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{overdueCount}</p>
          <p className="text-sm text-white/80 mt-1">Overdue</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 p-5 shadow-lg shadow-purple-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{students.length.toLocaleString('en-IN')}</p>
          <p className="text-sm text-white/80 mt-1">Members</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Monthly Issue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyIssueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={1} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(value) => [value, 'Books Issued']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="issues" fill="url(#barGradient)" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-500" />
              Category Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {categoryDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Share']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-amber-500" />
              Popular Books (Top 5)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {popularBooks.map((book, idx) => (
                <div key={book.title} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-xs font-bold text-blue-700">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{book.title}</p>
                        <p className="text-[10px] text-muted-foreground">{book.author}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">{book.issues} issues</Badge>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden ml-9">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                      style={{ width: `${(book.issues / maxIssues) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4 text-green-500" />
                Today&apos;s Transactions
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/dashboard/librarian/issue-return')}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2.5 font-medium text-muted-foreground">Book</th>
                    <th className="text-left py-2.5 font-medium text-muted-foreground">Student</th>
                    <th className="text-left py-2.5 font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-2.5 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todayTransactions.map((t) => (
                    <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-2.5">
                        <p className="font-medium text-xs truncate max-w-[140px]">{t.bookTitle}</p>
                      </td>
                      <td className="py-2.5 text-xs">{t.studentName}</td>
                      <td className="py-2.5 text-xs text-muted-foreground">{t.issueDate}</td>
                      <td className="py-2.5">
                        <Badge
                          className={
                            t.status === 'Issued'
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                              : t.status === 'Returned'
                              ? 'bg-green-100 text-green-700 hover:bg-green-100'
                              : 'bg-red-100 text-red-700 hover:bg-red-100'
                          }
                        >
                          {t.status}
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

      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Button
              className="h-auto py-5 flex flex-col gap-2 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/20"
              onClick={() => router.push('/dashboard/librarian/issue-return')}
            >
              <BookCopy className="h-5 w-5" />
              <span className="text-xs font-medium">Issue Book</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-5 flex flex-col gap-2 rounded-xl border-2 hover:bg-green-50 hover:border-green-200"
              onClick={() => router.push('/dashboard/librarian/issue-return')}
            >
              <ArrowRightLeft className="h-5 w-5 text-green-500" />
              <span className="text-xs font-medium">Return Book</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-5 flex flex-col gap-2 rounded-xl border-2 hover:bg-purple-50 hover:border-purple-200"
              onClick={() => router.push('/dashboard/librarian/add-book')}
            >
              <Plus className="h-5 w-5 text-purple-500" />
              <span className="text-xs font-medium">Add Book</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-5 flex flex-col gap-2 rounded-xl border-2 hover:bg-red-50 hover:border-red-200"
              onClick={() => router.push('/dashboard/librarian/overdue')}
            >
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span className="text-xs font-medium">View Overdue</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
