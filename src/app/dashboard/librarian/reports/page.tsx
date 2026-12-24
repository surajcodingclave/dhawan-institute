'use client';

import { useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { downloadCsv } from '@/lib/export';
import { useLibraryStore } from '@/lib/stores/library-store';
import { formatINR } from '@/lib/selectors';
import {
  BarChart3,
  FileText,
  BookOpen,
  Users,
  AlertTriangle,
  TrendingUp,
  Download,
} from 'lucide-react';

const reports = [
  {
    title: 'Daily Transaction Report',
    description: 'Summary of all book issues and returns for today including fine collections.',
    icon: FileText,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    kind: 'issued' as const,
  },
  {
    title: 'Book Inventory Report',
    description: 'Complete catalog inventory with available copies, issued count, and shelf locations.',
    icon: BookOpen,
    color: 'text-green-600',
    bg: 'bg-green-100',
    kind: 'books' as const,
  },
  {
    title: 'Member Activity Report',
    description: 'Student and staff reading habits, most active borrowers, and membership statistics.',
    icon: Users,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
    kind: 'issued' as const,
  },
  {
    title: 'Overdue & Fine Report',
    description: 'List of all overdue books, pending fines, and collection summary for the selected period.',
    icon: AlertTriangle,
    color: 'text-red-600',
    bg: 'bg-red-100',
    kind: 'issued' as const,
  },
  {
    title: 'Monthly Analytics Report',
    description: 'Monthly trends on book circulation, popular categories, peak times, and growth metrics.',
    icon: TrendingUp,
    color: 'text-orange-600',
    bg: 'bg-orange-100',
    kind: 'books' as const,
  },
];

export default function LibrarianReportsPage() {
  const books = useLibraryStore((s) => s.books);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);

  const stats = useMemo(() => {
    const totalBooks = books.reduce((s, b) => s + b.copies, 0);
    const currentlyIssued = issuedBooks.filter((i) => i.status !== 'Returned').length;
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const issuesThisMonth = issuedBooks.filter((i) => {
      const d = new Date(i.issueDate);
      return d.getMonth() === month && d.getFullYear() === year;
    }).length;
    const finesCollected = issuedBooks.reduce((s, i) => s + i.fine, 0);
    const returned = issuedBooks.filter((i) => i.status === 'Returned').length;
    const returnRate = issuedBooks.length > 0 ? ((returned / issuedBooks.length) * 100).toFixed(1) : '0.0';
    return { totalBooks, currentlyIssued, issuesThisMonth, finesCollected, returnRate };
  }, [books, issuedBooks]);

  const downloadReport = (title: string, kind: 'books' | 'issued') => {
    if (kind === 'books') {
      downloadCsv(
        'book-inventory.csv',
        books.map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          isbn: b.isbn,
          category: b.category,
          publisher: b.publisher,
          copies: b.copies,
          available: b.available,
          shelf: b.shelf,
        }))
      );
    } else {
      downloadCsv(
        'issued-books.csv',
        issuedBooks.map((i) => ({
          id: i.id,
          bookId: i.bookId,
          bookTitle: i.bookTitle,
          studentId: i.studentId,
          studentName: i.studentName,
          issueDate: i.issueDate,
          dueDate: i.dueDate,
          returnDate: i.returnDate ?? '',
          fine: i.fine,
          status: i.status,
        }))
      );
    }
    toast.success(`${title} downloaded`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Library Reports</h1>
        <p className="text-muted-foreground">Generate and download various library reports</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <Card key={report.title} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className={`h-10 w-10 rounded-lg ${report.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${report.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{report.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-xs text-muted-foreground flex-1">{report.description}</p>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => downloadReport(report.title, report.kind)}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{stats.totalBooks.toLocaleString('en-IN')}</p>
              <p className="text-xs text-muted-foreground">Total Books</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{stats.currentlyIssued}</p>
              <p className="text-xs text-muted-foreground">Currently Issued</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{stats.issuesThisMonth}</p>
              <p className="text-xs text-muted-foreground">Issues This Month</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold text-red-600">{formatINR(stats.finesCollected)}</p>
              <p className="text-xs text-muted-foreground">Fines Collected</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted">
              <p className="text-2xl font-bold text-green-600">{stats.returnRate}%</p>
              <p className="text-xs text-muted-foreground">Return Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
