export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  copies: number;
  available: number;
  shelf: string;
}

export interface IssuedBook {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  fine: number;
  status: 'Issued' | 'Returned' | 'Overdue';
}

export const books: Book[] = [
  { id: 'BK001', title: 'Mathematics for Class X (NCERT)', author: 'NCERT', isbn: '978-81-7450-481-1', category: 'Textbook', publisher: 'NCERT', copies: 50, available: 38, shelf: 'A-1' },
  { id: 'BK002', title: 'Science for Class X (NCERT)', author: 'NCERT', isbn: '978-81-7450-482-8', category: 'Textbook', publisher: 'NCERT', copies: 50, available: 41, shelf: 'A-1' },
  { id: 'BK003', title: 'English - First Flight (NCERT)', author: 'NCERT', isbn: '978-81-7450-483-5', category: 'Textbook', publisher: 'NCERT', copies: 50, available: 44, shelf: 'A-2' },
  { id: 'BK004', title: 'India and the Contemporary World - II', author: 'NCERT', isbn: '978-81-7450-484-2', category: 'Textbook', publisher: 'NCERT', copies: 40, available: 35, shelf: 'A-2' },
  { id: 'BK005', title: 'Hindi - Sparsh', author: 'NCERT', isbn: '978-81-7450-485-9', category: 'Textbook', publisher: 'NCERT', copies: 45, available: 40, shelf: 'A-3' },
  { id: 'BK006', title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', isbn: '978-81-7371-146-6', category: 'Biography', publisher: 'Universities Press', copies: 10, available: 6, shelf: 'B-1' },
  { id: 'BK007', title: 'The Discovery of India', author: 'Jawaharlal Nehru', isbn: '978-01-4303-103-3', category: 'History', publisher: 'Penguin Books', copies: 8, available: 5, shelf: 'B-1' },
  { id: 'BK008', title: 'Godan', author: 'Munshi Premchand', isbn: '978-81-7119-464-8', category: 'Fiction (Hindi)', publisher: 'Rajkamal Prakashan', copies: 12, available: 9, shelf: 'B-2' },
  { id: 'BK009', title: 'Malgudi Days', author: 'R.K. Narayan', isbn: '978-81-8515-864-2', category: 'Fiction (English)', publisher: 'Indian Thought Publications', copies: 10, available: 7, shelf: 'B-2' },
  { id: 'BK010', title: 'The Story of My Experiments with Truth', author: 'M.K. Gandhi', isbn: '978-81-7229-014-9', category: 'Autobiography', publisher: 'Navajivan Trust', copies: 8, available: 4, shelf: 'B-3' },
  { id: 'BK011', title: 'Concepts of Physics Vol. 1', author: 'H.C. Verma', isbn: '978-81-7709-017-8', category: 'Reference', publisher: 'Bharati Bhawan', copies: 15, available: 10, shelf: 'C-1' },
  { id: 'BK012', title: 'Concepts of Physics Vol. 2', author: 'H.C. Verma', isbn: '978-81-7709-035-2', category: 'Reference', publisher: 'Bharati Bhawan', copies: 15, available: 12, shelf: 'C-1' },
  { id: 'BK013', title: 'R.D. Sharma Mathematics Class XII', author: 'R.D. Sharma', isbn: '978-93-5253-113-7', category: 'Reference', publisher: 'Dhanpat Rai Publications', copies: 20, available: 14, shelf: 'C-2' },
  { id: 'BK014', title: 'Organic Chemistry (Morrison & Boyd)', author: 'Morrison & Boyd', isbn: '978-81-7758-829-0', category: 'Reference', publisher: 'Pearson', copies: 12, available: 8, shelf: 'C-2' },
  { id: 'BK015', title: 'Oxford English Dictionary (Compact)', author: 'Oxford University Press', isbn: '978-01-9957-532-0', category: 'Reference', publisher: 'Oxford University Press', copies: 5, available: 5, shelf: 'C-3' },
  { id: 'BK016', title: 'Panchtantra Ki Kahaniyaan', author: 'Vishnu Sharma', isbn: '978-81-8404-821-3', category: 'Children', publisher: 'Diamond Books', copies: 15, available: 11, shelf: 'D-1' },
  { id: 'BK017', title: 'Tenali Raman Stories', author: 'Various', isbn: '978-81-8404-534-2', category: 'Children', publisher: 'Sawan Books', copies: 12, available: 10, shelf: 'D-1' },
  { id: 'BK018', title: 'General Knowledge Encyclopedia', author: 'Manorama', isbn: '978-81-9006-921-5', category: 'General Knowledge', publisher: 'Manorama Publications', copies: 10, available: 7, shelf: 'D-2' },
  { id: 'BK019', title: 'Atlas of India', author: 'Oxford', isbn: '978-01-9807-764-3', category: 'Geography', publisher: 'Oxford University Press', copies: 8, available: 6, shelf: 'D-2' },
  { id: 'BK020', title: 'Bhagavad Gita (As It Is)', author: 'A.C. Bhaktivedanta Swami', isbn: '978-91-7149-357-4', category: 'Philosophy', publisher: 'BBT', copies: 6, available: 4, shelf: 'D-3' },
];

export const issuedBooks: IssuedBook[] = [
  { id: 'ISS001', bookId: 'BK006', bookTitle: 'Wings of Fire', studentId: 'STU001', studentName: 'Aarav Sharma', issueDate: '2026-03-10', dueDate: '2026-03-24', returnDate: '2026-03-22', fine: 0, status: 'Returned' },
  { id: 'ISS002', bookId: 'BK011', bookTitle: 'Concepts of Physics Vol. 1', studentId: 'STU023', studentName: 'Dhruv Nigam', issueDate: '2026-03-12', dueDate: '2026-03-26', returnDate: null, fine: 0, status: 'Overdue' },
  { id: 'ISS003', bookId: 'BK009', bookTitle: 'Malgudi Days', studentId: 'STU002', studentName: 'Ananya Verma', issueDate: '2026-03-15', dueDate: '2026-03-29', returnDate: '2026-03-28', fine: 0, status: 'Returned' },
  { id: 'ISS004', bookId: 'BK013', bookTitle: 'R.D. Sharma Mathematics Class XII', studentId: 'STU024', studentName: 'Riya Kapoor', issueDate: '2026-03-18', dueDate: '2026-04-01', returnDate: null, fine: 10, status: 'Overdue' },
  { id: 'ISS005', bookId: 'BK008', bookTitle: 'Godan', studentId: 'STU006', studentName: 'Diya Pandey', issueDate: '2026-03-20', dueDate: '2026-04-03', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS006', bookId: 'BK016', bookTitle: 'Panchtantra Ki Kahaniyaan', studentId: 'STU029', studentName: 'Krishna Maurya', issueDate: '2026-03-21', dueDate: '2026-04-04', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS007', bookId: 'BK010', bookTitle: 'The Story of My Experiments with Truth', studentId: 'STU004', studentName: 'Ishita Singh', issueDate: '2026-03-22', dueDate: '2026-04-05', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS008', bookId: 'BK007', bookTitle: 'The Discovery of India', studentId: 'STU025', studentName: 'Shaurya Patel', issueDate: '2026-03-05', dueDate: '2026-03-19', returnDate: '2026-03-25', fine: 30, status: 'Returned' },
  { id: 'ISS009', bookId: 'BK018', bookTitle: 'General Knowledge Encyclopedia', studentId: 'STU012', studentName: 'Anika Rastogi', issueDate: '2026-03-25', dueDate: '2026-04-08', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS010', bookId: 'BK014', bookTitle: 'Organic Chemistry (Morrison & Boyd)', studentId: 'STU023', studentName: 'Dhruv Nigam', issueDate: '2026-03-01', dueDate: '2026-03-15', returnDate: '2026-03-14', fine: 0, status: 'Returned' },
  { id: 'ISS011', bookId: 'BK001', bookTitle: 'Mathematics for Class X (NCERT)', studentId: 'STU003', studentName: 'Vivaan Gupta', issueDate: '2026-03-26', dueDate: '2026-04-09', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS012', bookId: 'BK017', bookTitle: 'Tenali Raman Stories', studentId: 'STU030', studentName: 'Sara Ahmad', issueDate: '2026-03-27', dueDate: '2026-04-10', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS013', bookId: 'BK006', bookTitle: 'Wings of Fire', studentId: 'STU009', studentName: 'Mohammed Zaid Khan', issueDate: '2026-03-28', dueDate: '2026-04-11', returnDate: null, fine: 0, status: 'Issued' },
  { id: 'ISS014', bookId: 'BK020', bookTitle: 'Bhagavad Gita (As It Is)', studentId: 'STU015', studentName: 'Advait Dubey', issueDate: '2026-03-10', dueDate: '2026-03-24', returnDate: '2026-03-23', fine: 0, status: 'Returned' },
  { id: 'ISS015', bookId: 'BK012', bookTitle: 'Concepts of Physics Vol. 2', studentId: 'STU025', studentName: 'Shaurya Patel', issueDate: '2026-03-29', dueDate: '2026-04-12', returnDate: null, fine: 0, status: 'Issued' },
];
