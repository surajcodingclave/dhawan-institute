'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLibraryStore } from '@/lib/stores/library-store';
import { Plus, BookOpen, Upload, RotateCcw, ImageIcon } from 'lucide-react';

const categories = [
  { value: 'textbook', label: 'Textbook' },
  { value: 'reference', label: 'Reference' },
  { value: 'fiction', label: 'Fiction' },
  { value: 'children', label: 'Children' },
  { value: 'science', label: 'Science' },
  { value: 'history', label: 'History' },
  { value: 'biography', label: 'Biography' },
];

export default function LibrarianAddBookPage() {
  const addBook = useLibraryStore((s) => s.addBook);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [csvInputKey, setCsvInputKey] = useState(0);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publisher, setPublisher] = useState('');
  const [category, setCategory] = useState('');
  const [editionYear, setEditionYear] = useState('');
  const [price, setPrice] = useState('');
  const [copies, setCopies] = useState('1');
  const [shelf, setShelf] = useState('');
  const [description, setDescription] = useState('');
  const [coverFileName, setCoverFileName] = useState('');

  const resetForm = () => {
    setTitle(''); setAuthor(''); setIsbn(''); setPublisher('');
    setCategory(''); setEditionYear(''); setPrice('');
    setCopies('1'); setShelf(''); setDescription(''); setCoverFileName('');
  };

  const submitBook = () => {
    if (!title.trim() || !author.trim() || !isbn.trim() || !publisher.trim() || !category || !shelf.trim()) {
      toast.error('Please fill in all required fields');
      return null;
    }
    const categoryLabel = categories.find((c) => c.value === category)?.label ?? category;
    const book = addBook({
      title: title.trim(),
      author: author.trim(),
      isbn: isbn.trim(),
      category: categoryLabel,
      publisher: publisher.trim(),
      copies: Math.max(1, Number(copies) || 1),
      shelf: shelf.trim(),
    });
    toast.success(`Book added (${book.id})`);
    return book;
  };

  const handleCsvUpload = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      toast.error('CSV needs a header row and at least one book');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const idx = (name: string) => headers.findIndex((h) => h === name || h.includes(name));
    const titleI = idx('title');
    const authorI = idx('author');
    const isbnI = idx('isbn');
    const categoryI = idx('category');
    const publisherI = idx('publisher');
    const copiesI = idx('copies');
    const shelfI = idx('shelf');
    if (titleI < 0 || authorI < 0 || isbnI < 0) {
      toast.error('CSV must include title, author, and isbn columns');
      return;
    }
    let added = 0;
    for (const line of lines.slice(1)) {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const bookTitle = cols[titleI];
      const bookAuthor = cols[authorI];
      const bookIsbn = cols[isbnI];
      if (!bookTitle || !bookAuthor || !bookIsbn) continue;
      addBook({
        title: bookTitle,
        author: bookAuthor,
        isbn: bookIsbn,
        category: (categoryI >= 0 ? cols[categoryI] : undefined) || 'General',
        publisher: (publisherI >= 0 ? cols[publisherI] : undefined) || 'Unknown',
        copies: Math.max(1, Number(copiesI >= 0 ? cols[copiesI] : 1) || 1),
        shelf: (shelfI >= 0 ? cols[shelfI] : undefined) || 'A-1',
      });
      added += 1;
    }
    setCsvInputKey((k) => k + 1);
    toast.success(added ? `Imported ${added} book${added === 1 ? '' : 's'}` : 'No valid rows found');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add New Book</h1>
          <p className="text-muted-foreground">Add a new book to the library catalog</p>
        </div>
        <div>
          <input
            key={csvInputKey}
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleCsvUpload(e.target.files?.[0] ?? null)}
          />
          <Button variant="outline" type="button" onClick={() => csvInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Upload CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Book Details
          </CardTitle>
          <CardDescription>Fill in the details below. Fields marked with * are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="title">Book Title *</Label>
              <Input
                id="title"
                placeholder="Enter the full title of the book"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Full title as printed on the cover</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="author">Author *</Label>
              <Input
                id="author"
                placeholder="e.g. R.K. Narayan"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Primary author or organization</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="isbn">ISBN *</Label>
              <Input
                id="isbn"
                placeholder="978-XX-XXXX-XXX-X"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">13-digit International Standard Book Number</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="publisher">Publisher *</Label>
              <Input
                id="publisher"
                placeholder="e.g. NCERT, Pearson, Oxford"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">Classification for shelf arrangement</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edition">Edition Year</Label>
              <Input
                id="edition"
                placeholder="e.g. 2024"
                type="number"
                min="1900"
                max="2030"
                value={editionYear}
                onChange={(e) => setEditionYear(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Year this edition was published</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price">Price (Rs.) *</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-muted-foreground">Rs.</span>
                <Input
                  id="price"
                  type="number"
                  placeholder="0.00"
                  className="pl-10"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">Purchase price per copy</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="copies">Total Copies *</Label>
              <Input
                id="copies"
                type="number"
                placeholder="1"
                min="1"
                value={copies}
                onChange={(e) => setCopies(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Number of copies being added</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="shelf">Shelf Location *</Label>
              <Input
                id="shelf"
                placeholder="e.g. A-1, B-2, C-3"
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Rack and shelf code for physical location</p>
            </div>

            <div className="space-y-1.5">
              <Label>Cover Image (optional)</Label>
              <div
                className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => setCoverFileName('book-cover.jpg')}
              >
                {coverFileName ? (
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <ImageIcon className="h-4 w-4 text-green-600" />
                    <span>{coverFileName}</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload className="h-6 w-6 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Click to upload cover image</p>
                    <p className="text-[10px] text-muted-foreground">JPG, PNG up to 2MB</p>
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the book, synopsis, or notes for cataloging..."
                className="min-h-[100px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="flex justify-between">
                <p className="text-[11px] text-muted-foreground">Optional synopsis or cataloging notes</p>
                <p className="text-[11px] text-muted-foreground">{description.length}/500</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 mt-6 pt-4 border-t">
            <Button variant="ghost" onClick={resetForm}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Clear Form
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const book = submitBook();
                if (book) resetForm();
              }}
            >
              Add & Add Another
            </Button>
            <Button
              onClick={() => {
                const book = submitBook();
                if (book) resetForm();
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Book
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
