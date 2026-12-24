'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useLibraryStore } from '@/lib/stores/library-store';
import { toast } from 'sonner';
import { BookOpen, Search, RotateCcw, Clock, CheckCircle2 } from 'lucide-react';

export default function StudentLibraryPage() {
  const student = useCurrentStudent();
  const books = useLibraryStore((s) => s.books);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const renewBook = useLibraryStore((s) => s.renewBook);
  const [search, setSearch] = useState('');

  const currentlyIssued = issuedBooks.filter(
    (b) => student && b.studentId === student.id && (b.status === 'Issued' || b.status === 'Overdue')
  );
  const pastHistory = issuedBooks.filter(
    (b) => student && b.studentId === student.id && b.status === 'Returned'
  );

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Library</h1>
        <p className="text-muted-foreground">Manage your book issues and explore the catalog</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Currently Issued Books
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentlyIssued.length > 0 ? (
            <div className="space-y-3">
              {currentlyIssued.map((book) => (
                <div key={book.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex gap-3">
                    <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <BookOpen className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{book.bookTitle}</h3>
                      <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                        <span>Issued: {book.issueDate}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due: {book.dueDate}
                        </span>
                      </div>
                      <Badge
                        variant={book.status === 'Overdue' ? 'destructive' : 'secondary'}
                        className="mt-1 text-[10px]"
                      >
                        {book.status}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const result = renewBook(book.id);
                      if ('error' in result) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success(`Renewed until ${result.dueDate}`);
                    }}
                  >
                    <RotateCcw className="mr-2 h-3 w-3" />
                    Renew
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">
              No books currently issued
            </p>
          )}
        </CardContent>
      </Card>

      {pastHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Reading History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pastHistory.map((book) => (
                <div key={book.id} className="flex items-center justify-between rounded-lg border p-3 bg-muted/30">
                  <div>
                    <p className="text-sm font-medium">{book.bookTitle}</p>
                    <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                      <span>Issued: {book.issueDate}</span>
                      <span>Returned: {book.returnDate}</span>
                      {book.fine > 0 && (
                        <span className="text-red-600">Fine: ₹{book.fine}</span>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600 border-green-200">
                    Returned
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search Books
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, author..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Available</TableHead>
                <TableHead>Shelf</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBooks.slice(0, 10).map((book) => (
                <TableRow key={book.id}>
                  <TableCell className="font-medium">{book.title}</TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{book.category}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={book.available > 0 ? 'text-green-600' : 'text-red-600'}>
                      {book.available}/{book.copies}
                    </span>
                  </TableCell>
                  <TableCell>{book.shelf}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
