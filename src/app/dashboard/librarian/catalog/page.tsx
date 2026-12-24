'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useLibraryStore } from '@/lib/stores/library-store';
import type { Book } from '@/data/library';
import { Search, Plus, BookOpen, Eye, Pencil, Trash2, MapPin, Hash, Building2, Layers, Calendar } from 'lucide-react';

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  category: '',
  edition: '',
  price: '',
  copies: '1',
  shelf: '',
  description: '',
};

export default function LibrarianCatalogPage() {
  const books = useLibraryStore((s) => s.books);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const addBook = useLibraryStore((s) => s.addBook);
  const updateBook = useLibraryStore((s) => s.updateBook);
  const removeBook = useLibraryStore((s) => s.removeBook);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [viewBook, setViewBook] = useState<Book | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [deleteBook, setDeleteBook] = useState<Book | null>(null);
  const [form, setForm] = useState(emptyForm);

  const categories = useMemo(() => [...new Set(books.map((b) => b.category))], [books]);

  const filtered = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.isbn.includes(search);
    const matchesCategory = categoryFilter === 'all' || b.category === categoryFilter;
    const matchesAvailability =
      availabilityFilter === 'all' ||
      (availabilityFilter === 'available' && b.available > 0) ||
      (availabilityFilter === 'unavailable' && b.available === 0);
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const bookIssueHistory = viewBook
    ? issuedBooks.filter((ib) => ib.bookId === viewBook.id)
    : [];

  const resetForm = () => setForm(emptyForm);

  const setField = (key: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const parseCopies = (value: string) => Math.max(1, Number(value) || 1);

  const handleAddBook = () => {
    if (!form.title.trim() || !form.author.trim() || !form.isbn.trim() || !form.category || !form.publisher.trim() || !form.shelf.trim()) {
      toast.error('Please fill in title, author, ISBN, publisher, category, and shelf');
      return;
    }
    const copies = parseCopies(form.copies);
    const book = addBook({
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      category: form.category,
      publisher: form.publisher.trim(),
      copies,
      shelf: form.shelf.trim(),
    });
    toast.success(`Book added (${book.id})`);
    resetForm();
    setAddOpen(false);
  };

  const openEdit = (book: Book) => {
    setEditBook(book);
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publisher: book.publisher,
      category: book.category,
      edition: '',
      price: '',
      copies: String(book.copies),
      shelf: book.shelf,
      description: '',
    });
  };

  const handleUpdateBook = () => {
    if (!editBook) return;
    if (!form.title.trim() || !form.author.trim() || !form.isbn.trim() || !form.category || !form.publisher.trim() || !form.shelf.trim()) {
      toast.error('Please fill in title, author, ISBN, publisher, category, and shelf');
      return;
    }
    const copies = parseCopies(form.copies);
    const issued = editBook.copies - editBook.available;
    const available = Math.max(0, copies - issued);
    updateBook(editBook.id, {
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      category: form.category,
      publisher: form.publisher.trim(),
      copies,
      shelf: form.shelf.trim(),
      available,
    });
    toast.success(`Updated ${form.title.trim()}`);
    if (viewBook?.id === editBook.id) {
      setViewBook({
        ...editBook,
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        category: form.category,
        publisher: form.publisher.trim(),
        copies,
        shelf: form.shelf.trim(),
        available,
      });
    }
    setEditBook(null);
    resetForm();
  };

  const handleDeleteBook = () => {
    if (!deleteBook) return;
    removeBook(deleteBook.id);
    toast.success(`Removed ${deleteBook.title}`);
    if (viewBook?.id === deleteBook.id) setViewBook(null);
    setDeleteBook(null);
  };

  const bookFormFields = (
    <div className="grid gap-4 py-4 sm:grid-cols-2">
      <div className="sm:col-span-2 space-y-1.5">
        <Label htmlFor="cat-title">Book Title</Label>
        <Input id="cat-title" placeholder="Enter the full title" value={form.title} onChange={(e) => setField('title', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-author">Author</Label>
        <Input id="cat-author" placeholder="Author name" value={form.author} onChange={(e) => setField('author', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-isbn">ISBN</Label>
        <Input id="cat-isbn" placeholder="978-XX-XXXX-XXX-X" value={form.isbn} onChange={(e) => setField('isbn', e.target.value)} />
        <p className="text-[11px] text-muted-foreground">13-digit International Standard Book Number</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-publisher">Publisher</Label>
        <Input id="cat-publisher" placeholder="Publisher name" value={form.publisher} onChange={(e) => setField('publisher', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select value={form.category} onValueChange={(v) => v && setField('category', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-edition">Edition Year</Label>
        <Input id="cat-edition" placeholder="e.g. 2024" value={form.edition} onChange={(e) => setField('edition', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-price">Price (INR)</Label>
        <Input id="cat-price" type="number" placeholder="0.00" value={form.price} onChange={(e) => setField('price', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-copies">Total Copies</Label>
        <Input id="cat-copies" type="number" min="1" placeholder="1" value={form.copies} onChange={(e) => setField('copies', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-shelf">Shelf Location</Label>
        <Input id="cat-shelf" placeholder="e.g. A-1, B-2" value={form.shelf} onChange={(e) => setField('shelf', e.target.value)} />
      </div>
      <div className="sm:col-span-2 space-y-1.5">
        <Label htmlFor="cat-desc">Description</Label>
        <Textarea id="cat-desc" placeholder="Brief description of the book (optional)" className="min-h-[80px]" value={form.description} onChange={(e) => setField('description', e.target.value)} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Book Catalog</h1>
          <p className="text-muted-foreground">Browse and manage the library collection</p>
        </div>
        <Button onClick={() => { resetForm(); setAddOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Book
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              All Books ({filtered.length})
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search title, author, ISBN..."
                  className="pl-8 w-64"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={(v) => v && setCategoryFilter(v)}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={availabilityFilter} onValueChange={(v) => v && setAvailabilityFilter(v)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="unavailable">All Issued</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>ISBN</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Copies</TableHead>
                <TableHead className="text-center">Available</TableHead>
                <TableHead>Shelf</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((book) => (
                <TableRow key={book.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">{book.title}</TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell className="font-mono text-xs">{book.isbn}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{book.category}</Badge>
                  </TableCell>
                  <TableCell className="text-center">{book.copies}</TableCell>
                  <TableCell className="text-center">
                    <span className={book.available > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {book.available}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">{book.shelf}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setViewBook(book)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(book)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteBook(book)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">No books match your filters.</div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!viewBook} onOpenChange={(open) => { if (!open) setViewBook(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          {viewBook && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg">{viewBook.title}</DialogTitle>
                <DialogDescription>Book ID: {viewBook.id}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Author</p>
                      <p className="text-sm font-medium">{viewBook.author}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Hash className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">ISBN</p>
                      <p className="text-sm font-mono">{viewBook.isbn}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Publisher</p>
                      <p className="text-sm font-medium">{viewBook.publisher}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Layers className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Category</p>
                      <Badge variant="outline">{viewBook.category}</Badge>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Edition Year</p>
                      <p className="text-sm font-medium">2024</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Shelf Location</p>
                      <Badge variant="secondary">{viewBook.shelf}</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-lg border p-4 bg-muted/30">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{viewBook.copies}</p>
                    <p className="text-xs text-muted-foreground">Total Copies</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${viewBook.available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {viewBook.available}
                    </p>
                    <p className="text-xs text-muted-foreground">Available</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Description</p>
                  <p className="text-sm text-muted-foreground italic">
                    A comprehensive resource in the {viewBook.category} category, published by {viewBook.publisher}. Widely used by students across multiple classes.
                  </p>
                </div>

                {bookIssueHistory.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Issue History ({bookIssueHistory.length} records)</p>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">Student</TableHead>
                            <TableHead className="text-xs">Issued</TableHead>
                            <TableHead className="text-xs">Due</TableHead>
                            <TableHead className="text-xs">Returned</TableHead>
                            <TableHead className="text-xs text-center">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {bookIssueHistory.map((ib) => (
                            <TableRow key={ib.id}>
                              <TableCell className="text-xs">{ib.studentName}</TableCell>
                              <TableCell className="text-xs">{ib.issueDate}</TableCell>
                              <TableCell className="text-xs">{ib.dueDate}</TableCell>
                              <TableCell className="text-xs">{ib.returnDate ?? '-'}</TableCell>
                              <TableCell className="text-center">
                                <Badge variant={ib.status === 'Returned' ? 'secondary' : ib.status === 'Overdue' ? 'destructive' : 'default'} className="text-[10px]">
                                  {ib.status}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewBook(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Book</DialogTitle>
            <DialogDescription>Enter book details to add to the library catalog</DialogDescription>
          </DialogHeader>
          {bookFormFields}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAddBook}>
              <Plus className="mr-2 h-4 w-4" />
              Add Book
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editBook} onOpenChange={(open) => { if (!open) { setEditBook(null); resetForm(); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Book</DialogTitle>
            <DialogDescription>Update catalog entry {editBook ? `(${editBook.id})` : ''}</DialogDescription>
          </DialogHeader>
          {bookFormFields}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditBook(null); resetForm(); }}>Cancel</Button>
            <Button onClick={handleUpdateBook}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteBook} onOpenChange={(open) => { if (!open) setDeleteBook(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Book</DialogTitle>
            <DialogDescription>
              Remove {deleteBook?.title} from the catalog? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteBook(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteBook}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
