export type Role = "admin" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  joined: string;
}

export const CATEGORIES = ["Fiksi", "Anak", "Sains", "Sejarah", "Pengembangan Diri"] as const;

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  year: number;
  total: number;
  stock: number;
  cover: number;
  synopsis: string;
}

export interface Loan {
  id: string;
  bookId: string;
  userId: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
}

export interface LibraryData {
  users: User[];
  books: Book[];
  loans: Loan[];
}

export type LoanStatus = "dipinjam" | "terlambat" | "dikembalikan";
export type Result = { ok: true; data: LibraryData } | { ok: false; reason: string };

/** Lama peminjaman dalam hari. */
export const LOAN_DAYS = 7;
/** Jumlah buku yang boleh dipinjam satu anggota pada saat bersamaan. */
export const MAX_ACTIVE_LOANS = 3;

export function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function toUTC(iso: string): number {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  return new Date(toUTC(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / 86_400_000);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(toUTC(iso)));
}

export function loanStatus(loan: Loan, today: string): LoanStatus {
  if (loan.returnedAt) return "dikembalikan";
  return daysBetween(loan.dueAt, today) > 0 ? "terlambat" : "dipinjam";
}

export function activeLoansOf(loans: Loan[], userId: string): Loan[] {
  return loans.filter((l) => l.userId === userId && !l.returnedAt);
}

export function borrowBook(
  data: LibraryData,
  bookId: string,
  userId: string,
  today: string,
  loanId: string,
): Result {
  const book = data.books.find((b) => b.id === bookId);
  if (!book) return { ok: false, reason: "Buku tidak ditemukan." };
  if (book.stock <= 0) return { ok: false, reason: "Stok buku ini sedang habis." };
  const active = activeLoansOf(data.loans, userId);
  if (active.some((l) => l.bookId === bookId))
    return { ok: false, reason: "Kamu masih meminjam buku ini." };
  if (active.length >= MAX_ACTIVE_LOANS)
    return { ok: false, reason: `Maksimal ${MAX_ACTIVE_LOANS} buku dipinjam sekaligus.` };
  if (active.some((l) => loanStatus(l, today) === "terlambat"))
    return { ok: false, reason: "Kembalikan dulu buku yang terlambat." };
  const loan: Loan = {
    id: loanId,
    bookId,
    userId,
    borrowedAt: today,
    dueAt: addDays(today, LOAN_DAYS),
    returnedAt: null,
  };
  return {
    ok: true,
    data: {
      ...data,
      books: data.books.map((b) => (b.id === bookId ? { ...b, stock: b.stock - 1 } : b)),
      loans: [loan, ...data.loans],
    },
  };
}

export function returnLoan(data: LibraryData, loanId: string, today: string): Result {
  const loan = data.loans.find((l) => l.id === loanId);
  if (!loan) return { ok: false, reason: "Data peminjaman tidak ditemukan." };
  if (loan.returnedAt) return { ok: false, reason: "Buku ini sudah dikembalikan." };
  return {
    ok: true,
    data: {
      ...data,
      loans: data.loans.map((l) => (l.id === loanId ? { ...l, returnedAt: today } : l)),
      books: data.books.map((b) =>
        b.id === loan.bookId ? { ...b, stock: Math.min(b.total, b.stock + 1) } : b,
      ),
    },
  };
}

export interface BookInput {
  title: string;
  author: string;
  category: string;
  year: number;
  total: number;
  synopsis: string;
}

export function saveBook(data: LibraryData, input: BookInput, id: string, isNew: boolean): Result {
  if (!input.title.trim() || !input.author.trim())
    return { ok: false, reason: "Judul dan penulis wajib diisi." };
  if (!Number.isInteger(input.total) || input.total < 1)
    return { ok: false, reason: "Jumlah eksemplar minimal 1." };
  if (isNew) {
    const book: Book = { ...input, id, stock: input.total, cover: data.books.length % 5 };
    return { ok: true, data: { ...data, books: [book, ...data.books] } };
  }
  const current = data.books.find((b) => b.id === id);
  if (!current) return { ok: false, reason: "Buku tidak ditemukan." };
  const onLoan = current.total - current.stock;
  if (input.total < onLoan)
    return { ok: false, reason: `Masih ada ${onLoan} eksemplar yang sedang dipinjam.` };
  return {
    ok: true,
    data: {
      ...data,
      books: data.books.map((b) =>
        b.id === id ? { ...b, ...input, stock: input.total - onLoan } : b,
      ),
    },
  };
}

export function deleteBook(data: LibraryData, id: string): Result {
  if (data.loans.some((l) => l.bookId === id && !l.returnedAt))
    return { ok: false, reason: "Buku ini masih dipinjam, belum bisa dihapus." };
  return { ok: true, data: { ...data, books: data.books.filter((b) => b.id !== id) } };
}

/** Data contoh. Tanggal dihitung relatif terhadap hari ini supaya selalu masuk akal. */
export function createSeed(today: string): LibraryData {
  const users: User[] = [
    { id: "u1", name: "Ratna Wulandari", email: "admin@bukupinjam.id", password: "admin123", role: "admin", joined: addDays(today, -420) },
    { id: "u2", name: "Sari Lestari", email: "sari@bukupinjam.id", password: "anggota123", role: "client", joined: addDays(today, -210) },
    { id: "u3", name: "Budi Santoso", email: "budi@bukupinjam.id", password: "anggota123", role: "client", joined: addDays(today, -160) },
    { id: "u4", name: "Dewi Anggraini", email: "dewi@bukupinjam.id", password: "anggota123", role: "client", joined: addDays(today, -95) },
    { id: "u5", name: "Rizky Pratama", email: "rizky@bukupinjam.id", password: "anggota123", role: "client", joined: addDays(today, -30) },
  ];
  const raw: Array<[string, string, string, number, number, string]> = [
    ["Laskar Pelangi", "Andrea Hirata", "Fiksi", 2005, 3, "Kisah sepuluh anak Belitung yang berjuang bersekolah di tengah keterbatasan."],
    ["Bumi Manusia", "Pramoedya Ananta Toer", "Fiksi", 1980, 2, "Minke, pemuda pribumi, mencari jati diri di masa kolonial Hindia Belanda."],
    ["Negeri 5 Menara", "Ahmad Fuadi", "Fiksi", 2009, 2, "Persahabatan enam santri dengan mimpi besar menjelajah dunia."],
    ["Filosofi Teras", "Henry Manampiring", "Pengembangan Diri", 2018, 2, "Pengantar filsafat Stoa untuk hidup yang lebih tenang."],
    ["Sapiens", "Yuval Noah Harari", "Sejarah", 2011, 1, "Riwayat singkat umat manusia dari zaman batu sampai sekarang."],
    ["Si Kancil dan Buaya", "Tim Dongeng Nusantara", "Anak", 2015, 4, "Dongeng klasik tentang kancil cerdik yang menyeberangi sungai."],
    ["Atomic Habits", "James Clear", "Pengembangan Diri", 2018, 2, "Perubahan kecil yang memberi hasil luar biasa."],
    ["Cantik Itu Luka", "Eka Kurniawan", "Fiksi", 2002, 1, "Saga keluarga Dewi Ayu di kota fiktif Halimunda."],
    ["Kosmos", "Carl Sagan", "Sains", 1980, 1, "Perjalanan memahami alam semesta dan tempat kita di dalamnya."],
    ["Hujan", "Tere Liye", "Fiksi", 2016, 2, "Tentang persahabatan, cinta, dan melupakan di masa depan."],
    ["Ensiklopedia Hewan untuk Anak", "Tim Pustaka Cilik", "Anak", 2019, 2, "Mengenal ratusan hewan lewat gambar dan fakta seru."],
    ["Sejarah Indonesia Modern", "M.C. Ricklefs", "Sejarah", 1981, 1, "Rujukan sejarah Indonesia sejak abad ke-13."],
    ["Mengapa Langit Biru?", "Tim Sains Ceria", "Sains", 2020, 3, "Jawaban sederhana untuk pertanyaan sains sehari-hari."],
  ];
  const loans: Loan[] = [
    { id: "l1", bookId: "b1", userId: "u2", borrowedAt: addDays(today, -3), dueAt: addDays(today, 4), returnedAt: null },
    { id: "l2", bookId: "b5", userId: "u2", borrowedAt: addDays(today, -11), dueAt: addDays(today, -4), returnedAt: null },
    { id: "l3", bookId: "b4", userId: "u2", borrowedAt: addDays(today, -40), dueAt: addDays(today, -33), returnedAt: addDays(today, -35) },
    { id: "l4", bookId: "b8", userId: "u3", borrowedAt: addDays(today, -6), dueAt: addDays(today, 1), returnedAt: null },
    { id: "l5", bookId: "b6", userId: "u4", borrowedAt: addDays(today, -1), dueAt: addDays(today, 6), returnedAt: null },
    { id: "l6", bookId: "b2", userId: "u4", borrowedAt: addDays(today, -9), dueAt: addDays(today, -2), returnedAt: null },
    { id: "l7", bookId: "b10", userId: "u5", borrowedAt: addDays(today, -20), dueAt: addDays(today, -13), returnedAt: addDays(today, -14) },
    { id: "l8", bookId: "b7", userId: "u3", borrowedAt: addDays(today, -25), dueAt: addDays(today, -18), returnedAt: addDays(today, -16) },
  ];
  const books: Book[] = raw.map(([title, author, category, year, total, synopsis], i) => {
    const id = `b${i + 1}`;
    const onLoan = loans.filter((l) => l.bookId === id && !l.returnedAt).length;
    return { id, title, author, category, year, total, stock: total - onLoan, cover: i % 5, synopsis };
  });
  return { users, books, loans };
}
