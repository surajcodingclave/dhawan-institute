'use client';

import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLibraryStore } from '@/lib/stores/library-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { BookCopy, RotateCcw, Search, ArrowRightLeft, User, BookOpen, CalendarDays, AlertTriangle } from 'lucide-react';

export default function LibrarianIssueReturnPage() {
  const books = useLibraryStore((s) => s.books);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const issueBook = useLibraryStore((s) => s.issueBook);
  const returnBook = useLibraryStore((s) => s.returnBook);
  const students = useStudentsStore((s) => s.students);

  const [studentSearch, setStudentSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [studentDropdownOpen, setStudentDropdownOpen] = useState(false);
  const [bookDropdownOpen, setBookDropdownOpen] = useState(false);

  const [returnSearch, setReturnSearch] = useState('');
  const [selectedReturnId, setSelectedReturnId] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const dueDate = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

  const filteredStudents = useMemo(() => {
    if (!studentSearch.trim()) return [];
    const q = studentSearch.toLowerCase();
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)).slice(0, 6);
  }, [studentSearch, students]);

  const filteredBooks = useMemo(() => {
    if (!bookSearch.trim()) return [];
    const q = bookSearch.toLowerCase();
    return books.filter((b) => b.title.toLowerCase().includes(q) || b.id.toLowerCase().includes(q) || b.isbn.includes(q)).filter((b) => b.available > 0).slice(0, 6);
  }, [bookSearch, books]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId) ?? null;
  const selectedBook = books.find((b) => b.id === selectedBookId) ?? null;

  const matchingIssues = useMemo(() => {
    if (!returnSearch.trim()) return [];
    const q = returnSearch.toLowerCase();
    return issuedBooks.filter(
      (ib) => ib.status !== 'Returned' && (ib.id.toLowerCase().includes(q) || ib.studentName.toLowerCase().includes(q) || ib.studentId.toLowerCase().includes(q) || ib.bookTitle.toLowerCase().includes(q))
    );
  }, [returnSearch, issuedBooks]);

  const selectedReturn = issuedBooks.find((ib) => ib.id === selectedReturnId) ?? null;

  function calcOverdue(dueDateStr: string): { days: number; fine: number } {
    const due = new Date(dueDateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - due.getTime()) / 86400000);
    const days = diff > 0 ? diff : 0;
    return { days, fine: days * 2 };
  }

  const handleIssue = () => {
    if (!selectedStudent || !selectedBook) return;
    const result = issueBook(selectedBook.id, selectedStudent.id, selectedStudent.name);
    if ('error' in result) {
      toast.error(result.error);
      return;
    }
    toast.success(`Issued ${result.bookTitle} (${result.id})`);
    setSelectedStudentId(null);
    setSelectedBookId(null);
    setStudentSearch('');
    setBookSearch('');
  };

  const handleReturn = () => {
    if (!selectedReturn) return;
    const result = returnBook(selectedReturn.id);
    if ('error' in result) {
      toast.error(result.error);
      return;
    }
    const fineNote = result.fine > 0 ? ` Fine ₹${result.fine}.` : '';
    toast.success(`Returned ${result.bookTitle} (${result.id}).${fineNote}`);
    setSelectedReturnId(null);
    setReturnSearch('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Issue & Return</h1>
        <p className="text-muted-foreground">Issue books to students and process returns</p>
      </div>

      <Tabs defaultValue="issue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="issue">Issue Book</TabsTrigger>
          <TabsTrigger value="return">Return Book</TabsTrigger>
        </TabsList>

        <TabsContent value="issue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookCopy className="h-4 w-4" />
                Issue a Book
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <User className="h-4 w-4" /> Student Search
                  </h4>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Type student name or ID..."
                      className="pl-8"
                      value={studentSearch}
                      onChange={(e) => { setStudentSearch(e.target.value); setStudentDropdownOpen(true); setSelectedStudentId(null); }}
                      onFocus={() => setStudentDropdownOpen(true)}
                    />
                    {studentDropdownOpen && filteredStudents.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full bg-background border rounded-md shadow-md max-h-48 overflow-y-auto">
                        {filteredStudents.map((s) => (
                          <button
                            key={s.id}
                            className="w-full text-left px-3 py-2 hover:bg-muted text-sm flex items-center justify-between"
                            onClick={() => { setSelectedStudentId(s.id); setStudentSearch(s.name); setStudentDropdownOpen(false); }}
                          >
                            <span className="font-medium">{s.name}</span>
                            <span className="text-xs text-muted-foreground">{s.id} | Class {s.class}-{s.section}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedStudent ? (
                    <div className="rounded-lg border p-3 bg-muted/30">
                      <p className="text-xs text-muted-foreground">Selected Student</p>
                      <p className="text-sm font-medium mt-1">{selectedStudent.name} ({selectedStudent.id})</p>
                      <p className="text-xs text-muted-foreground">Class {selectedStudent.class}-{selectedStudent.section} | Roll No. {selectedStudent.rollNo}</p>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
                      Search and select a student above
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <BookOpen className="h-4 w-4" /> Book Search
                  </h4>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Type book title, ID, or ISBN..."
                      className="pl-8"
                      value={bookSearch}
                      onChange={(e) => { setBookSearch(e.target.value); setBookDropdownOpen(true); setSelectedBookId(null); }}
                      onFocus={() => setBookDropdownOpen(true)}
                    />
                    {bookDropdownOpen && filteredBooks.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full bg-background border rounded-md shadow-md max-h-48 overflow-y-auto">
                        {filteredBooks.map((b) => (
                          <button
                            key={b.id}
                            className="w-full text-left px-3 py-2 hover:bg-muted text-sm flex items-center justify-between"
                            onClick={() => { setSelectedBookId(b.id); setBookSearch(b.title); setBookDropdownOpen(false); }}
                          >
                            <span className="font-medium truncate max-w-[200px]">{b.title}</span>
                            <span className="text-xs text-muted-foreground">{b.id} | Avail: {b.available}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedBook ? (
                    <div className="rounded-lg border p-3 bg-muted/30">
                      <p className="text-xs text-muted-foreground">Selected Book</p>
                      <p className="text-sm font-medium mt-1">{selectedBook.title} ({selectedBook.id})</p>
                      <p className="text-xs text-muted-foreground">{selectedBook.author} | Shelf: {selectedBook.shelf} | Available: {selectedBook.available}</p>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
                      Search and select a book above
                    </div>
                  )}
                </div>
              </div>

              {selectedStudent && selectedBook && (
                <div className="mt-4 grid grid-cols-2 gap-4 rounded-lg border p-4 bg-blue-50/50 dark:bg-blue-950/20">
                  <div>
                    <Label className="text-xs text-muted-foreground">Issue Date</Label>
                    <p className="text-sm font-medium flex items-center gap-1.5 mt-0.5">
                      <CalendarDays className="h-3.5 w-3.5" /> {today}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Due Date</Label>
                    <p className="text-sm font-medium flex items-center gap-1.5 mt-0.5">
                      <CalendarDays className="h-3.5 w-3.5" /> {dueDate}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-end mt-6">
                <Button
                  disabled={!selectedStudent || !selectedBook}
                  onClick={handleIssue}
                >
                  <BookCopy className="mr-2 h-4 w-4" />
                  Issue Book
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="return" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <RotateCcw className="h-4 w-4" />
                Return a Book
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Label htmlFor="returnSearch">Search by Book ID, Student Name, or Student ID</Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="returnSearch"
                      placeholder="e.g. ISS002 or Dhruv..."
                      className="pl-8"
                      value={returnSearch}
                      onChange={(e) => { setReturnSearch(e.target.value); setSelectedReturnId(null); }}
                    />
                  </div>
                  {!selectedReturnId && matchingIssues.length > 0 && (
                    <div className="mt-2 rounded-md border divide-y">
                      {matchingIssues.map((ib) => (
                        <button
                          key={ib.id}
                          className="w-full text-left px-3 py-2.5 hover:bg-muted text-sm flex items-center justify-between"
                          onClick={() => setSelectedReturnId(ib.id)}
                        >
                          <div>
                            <span className="font-medium">{ib.bookTitle}</span>
                            <span className="text-xs text-muted-foreground ml-2">({ib.id})</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-muted-foreground">{ib.studentName}</span>
                            <Badge variant={ib.status === 'Overdue' ? 'destructive' : 'default'} className="ml-2 text-[10px]">{ib.status}</Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedReturn && (() => {
                  const { days, fine } = calcOverdue(selectedReturn.dueDate);
                  return (
                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium text-sm mb-3">Return Details</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Book</p>
                          <p className="text-sm font-medium">{selectedReturn.bookTitle}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Student</p>
                          <p className="text-sm font-medium">{selectedReturn.studentName} ({selectedReturn.studentId})</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Issue Date</p>
                          <p className="text-sm">{selectedReturn.issueDate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Due Date</p>
                          <p className={`text-sm font-medium ${days > 0 ? 'text-red-600' : ''}`}>
                            {selectedReturn.dueDate} {days > 0 && '(Overdue)'}
                          </p>
                        </div>
                        {days > 0 && (
                          <>
                            <div>
                              <p className="text-xs text-muted-foreground">Overdue Days</p>
                              <p className="text-sm text-red-600 font-medium flex items-center gap-1">
                                <AlertTriangle className="h-3.5 w-3.5" /> {days} days
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Fine (at Rs.2/day)</p>
                              <p className="text-sm text-red-600 font-bold">Rs.{fine}</p>
                            </div>
                          </>
                        )}
                        {days === 0 && (
                          <div className="sm:col-span-2">
                            <p className="text-sm text-green-600 font-medium">Book is within due date. No fine applicable.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div className="flex justify-end">
                  <Button
                    disabled={!selectedReturn}
                    onClick={handleReturn}
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Return Book
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Return Date</TableHead>
                <TableHead className="text-right">Fine</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issuedBooks.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-mono text-xs">{record.id}</TableCell>
                  <TableCell className="font-medium max-w-[150px] truncate">{record.bookTitle}</TableCell>
                  <TableCell>{record.studentName}</TableCell>
                  <TableCell className="text-sm">{record.issueDate}</TableCell>
                  <TableCell className="text-sm">{record.dueDate}</TableCell>
                  <TableCell className="text-sm">{record.returnDate ?? '-'}</TableCell>
                  <TableCell className="text-right">
                    {record.fine > 0 ? <span className="text-red-600 font-medium">Rs.{record.fine}</span> : 'Rs.0'}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={record.status === 'Issued' ? 'default' : record.status === 'Returned' ? 'secondary' : 'destructive'}
                    >
                      {record.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
