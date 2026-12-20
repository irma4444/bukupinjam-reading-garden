import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { BookCover } from "@/components/book-cover";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useLibrary } from "@/hooks/use-library";
import { MAX_ACTIVE_LOANS, daysBetween, formatDate, loanStatus } from "@/lib/library";

export const Route = createFileRoute("/pinjaman")({
  head: () => ({
    meta: [
      { title: "Pinjaman Saya – BukuPinjam" },
      { name: "description", content: "Lihat buku yang sedang kamu pinjam, tanggal kembali, dan riwayat peminjaman." },
      { property: "og:title", content: "Pinjaman Saya – BukuPinjam" },
      { property: "og:description", content: "Pantau tanggal kembali dan riwayat peminjaman bukumu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell role="client" title="Pinjaman saya" subtitle="Buku yang sedang kamu bawa pulang dan riwayatnya.">
      <MyLoans />
    </AppShell>
  ),
});

function MyLoans() {
  const { loans, books, user, today, giveBack } = useLibrary();
  const mine = loans.filter((l) => l.userId === user?.id);
  const active = mine.filter((l) => !l.returnedAt);
  const history = mine.filter((l) => l.returnedAt);
  const bookOf = (id: string) => books.find((b) => b.id === id);

  return (
    <div className="grid gap-10">
      <section aria-labelledby="aktif">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 id="aktif" className="font-display text-2xl font-semibold">
            Sedang dipinjam
          </h2>
          <p className="text-sm text-muted-foreground">
            {active.length} dari {MAX_ACTIVE_LOANS} kuota
          </p>
        </div>
        {active.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <p className="text-muted-foreground">Kamu belum meminjam buku apa pun.</p>
            <Button asChild className="mt-4">
              <Link to="/katalog">Lihat katalog</Link>
            </Button>
          </div>
        ) : (
          <ul className="grid gap-3">
            {active.map((loan) => {
              const book = bookOf(loan.bookId);
              if (!book) return null;
              const status = loanStatus(loan, today);
              const left = daysBetween(today, loan.dueAt);
              return (
                <li
                  key={loan.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border bg-card p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                >
                  <BookCover book={book} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-display text-lg font-semibold">{book.title}</h3>
                      <StatusBadge status={status} />
                    </div>
                    <p className="text-sm text-muted-foreground">{book.author}</p>
                    <p className="mt-1 text-sm">
                      Kembali paling lambat <strong>{formatDate(loan.dueAt)}</strong>{" "}
                      <span className={status === "terlambat" ? "font-semibold text-destructive" : "text-muted-foreground"}>
                        {left < 0 ? `(terlambat ${-left} hari)` : left === 0 ? "(hari ini)" : `(${left} hari lagi)`}
                      </span>
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="col-span-2 sm:col-span-1"
                    aria-label={`Kembalikan ${book.title}`}
                    onClick={() => {
                      const r = giveBack(loan.id);
                      if (r.ok) toast.success(`"${book.title}" sudah dikembalikan. Terima kasih!`);
                      else toast.error(r.reason);
                    }}
                  >
                    Kembalikan
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="riwayat">
        <h2 id="riwayat" className="mb-4 font-display text-2xl font-semibold">
          Riwayat
        </h2>
        {history.length === 0 ? (
          <p className="text-muted-foreground">Belum ada riwayat peminjaman.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {history.map((loan) => {
              const book = bookOf(loan.bookId);
              return (
                <li key={loan.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{book?.title ?? "Buku sudah dihapus"}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(loan.borrowedAt)} – {loan.returnedAt ? formatDate(loan.returnedAt) : ""}
                    </p>
                  </div>
                  <StatusBadge status="dikembalikan" />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
