'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { books as bookSeed, issuedBooks as issueSeed, type Book, type IssuedBook } from '@/data/library';
import { nextPrefixedId, todayISO } from '@/lib/ids';

function addDays(iso: string, days: number) {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysLate(dueDate: string, returnDate: string) {
  const due = new Date(dueDate).getTime();
  const ret = new Date(returnDate).getTime();
  const diff = Math.ceil((ret - due) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

interface LibraryState {
  books: Book[];
  issuedBooks: IssuedBook[];
  addBook: (book: Omit<Book, 'id' | 'available'> & { id?: string }) => Book;
  updateBook: (id: string, patch: Partial<Book>) => void;
  removeBook: (id: string) => void;
  issueBook: (bookId: string, studentId: string, studentName: string, days?: number) => IssuedBook | { error: string };
  returnBook: (issueId: string) => IssuedBook | { error: string };
  renewBook: (issueId: string, extraDays?: number) => IssuedBook | { error: string };
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      books: bookSeed,
      issuedBooks: issueSeed,
      addBook: (input) => {
        const book: Book = {
          ...input,
          id: input.id ?? nextPrefixedId('BK', get().books.map((b) => b.id)),
          available: input.copies,
        };
        set({ books: [...get().books, book] });
        return book;
      },
      updateBook: (id, patch) =>
        set({ books: get().books.map((b) => (b.id === id ? { ...b, ...patch } : b)) }),
      removeBook: (id) => set({ books: get().books.filter((b) => b.id !== id) }),
      issueBook: (bookId, studentId, studentName, days = 14) => {
        const book = get().books.find((b) => b.id === bookId);
        if (!book) return { error: 'Book not found' };
        if (book.available <= 0) return { error: 'No copies available' };
        const today = todayISO();
        const issue: IssuedBook = {
          id: nextPrefixedId('ISS', get().issuedBooks.map((i) => i.id)),
          bookId,
          bookTitle: book.title,
          studentId,
          studentName,
          issueDate: today,
          dueDate: addDays(today, days),
          returnDate: null,
          fine: 0,
          status: 'Issued',
        };
        set({
          books: get().books.map((b) => (b.id === bookId ? { ...b, available: b.available - 1 } : b)),
          issuedBooks: [issue, ...get().issuedBooks],
        });
        return issue;
      },
      returnBook: (issueId) => {
        const issue = get().issuedBooks.find((i) => i.id === issueId);
        if (!issue) return { error: 'Issue record not found' };
        if (issue.status === 'Returned') return { error: 'Book already returned' };
        const today = todayISO();
        const late = daysLate(issue.dueDate, today);
        const updated: IssuedBook = {
          ...issue,
          returnDate: today,
          fine: late * 5,
          status: 'Returned',
        };
        set({
          issuedBooks: get().issuedBooks.map((i) => (i.id === issueId ? updated : i)),
          books: get().books.map((b) => (b.id === issue.bookId ? { ...b, available: b.available + 1 } : b)),
        });
        return updated;
      },
      renewBook: (issueId, extraDays = 14) => {
        const issue = get().issuedBooks.find((i) => i.id === issueId);
        if (!issue) return { error: 'Issue record not found' };
        if (issue.status === 'Returned') return { error: 'Cannot renew a returned book' };
        const updated: IssuedBook = {
          ...issue,
          dueDate: addDays(issue.dueDate, extraDays),
          status: 'Issued',
          fine: 0,
        };
        set({ issuedBooks: get().issuedBooks.map((i) => (i.id === issueId ? updated : i)) });
        return updated;
      },
    }),
    { name: 'educlave-library', storage: createJSONStorage(() => localStorage) }
  )
);
