import { describe, expect, it } from "vitest";
import { borrowBook, createSeed, deleteBook, loanStatus, returnLoan, MAX_ACTIVE_LOANS } from "@/lib/library";

const today = "2026-12-20";

describe("aturan peminjaman", () => {
  it("meminjam mengurangi stok dan jatuh tempo 7 hari kemudian", () => {
    const seed = createSeed(today);
    const r = borrowBook(seed, "b3", "u5", today, "x1");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.books.find((b) => b.id === "b3")?.stock).toBe(1);
    expect(r.data.loans[0]?.dueAt).toBe("2026-12-27");
  });

  it("menolak saat stok habis", () => {
    const r = borrowBook(createSeed(today), "b5", "u5", today, "x1");
    expect(r.ok).toBe(false);
  });

  it(`menolak pinjaman ke-${MAX_ACTIVE_LOANS + 1}`, () => {
    let data = createSeed(today);
    for (const id of ["b3", "b4", "b6"]) {
      const r = borrowBook(data, id, "u5", today, `x-${id}`);
      if (!r.ok) throw new Error(r.reason);
      data = r.data;
    }
    expect(borrowBook(data, "b7", "u5", today, "x4").ok).toBe(false);
  });

  it("menolak anggota yang punya buku terlambat", () => {
    expect(borrowBook(createSeed(today), "b3", "u2", today, "x1").ok).toBe(false);
  });

  it("pengembalian menambah stok dan mengubah status", () => {
    const seed = createSeed(today);
    const late = seed.loans.find((l) => l.id === "l2");
    expect(late && loanStatus(late, today)).toBe("terlambat");
    const r = returnLoan(seed, "l2", today);
    if (!r.ok) throw new Error(r.reason);
    expect(r.data.books.find((b) => b.id === "b5")?.stock).toBe(1);
    const after = r.data.loans.find((l) => l.id === "l2");
    expect(after && loanStatus(after, today)).toBe("dikembalikan");
  });

  it("buku yang masih dipinjam tidak bisa dihapus", () => {
    expect(deleteBook(createSeed(today), "b1").ok).toBe(false);
    expect(deleteBook(createSeed(today), "b3").ok).toBe(true);
  });
});
