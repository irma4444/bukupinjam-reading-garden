import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLibrary } from "@/hooks/use-library";
import { CATEGORIES, LOAN_DAYS, MAX_ACTIVE_LOANS, activeLoansOf, formatDate, addDays } from "@/lib/library";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/katalog")({
  validateSearch: (search: Record<string, unknown>): { q?: string; kategori?: string } => {
    const q = search["q"];
    const kategori = search["kategori"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof kategori === "string" && kategori ? { kategori } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Katalog Buku – BukuPinjam" },
      { name: "description", content: "Jelajahi koleksi buku taman baca dan pinjam buku yang tersedia." },
      { property: "og:title", content: "Katalog Buku – BukuPinjam" },
      { property: "og:description", content: "Cari buku berdasarkan judul, penulis, atau kategori lalu pinjam." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CatalogPage,
});

function CatalogPage() {
  return (
    <AppShell
      role="client"
      title="Katalog buku"
      subtitle={`Pinjam sampai ${MAX_ACTIVE_LOANS} buku sekaligus, masing-masing selama ${LOAN_DAYS} hari.`}
    >
      <Catalog />
    </AppShell>
  );
}

function Catalog() {
  const { books, loans, user, today, borrow } = useLibrary();
  const { q = "", kategori } = Route.useSearch();
  const navigate = Route.useNavigate();
  const mine = user ? activeLoansOf(loans, user.id) : [];

  const setQuery = (value: string) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const { q: _q, ...rest } = prev;
        return value ? { ...rest, q: value } : rest;
      },
    });
  const setCategory = (value: string | null) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const { kategori: _k, ...rest } = prev;
        return value ? { ...rest, kategori: value } : rest;
      },
    });

  const term = q.trim().toLowerCase();
  const shown = books.filter(
    (b) =>
      (!kategori || b.category === kategori) &&
      (!term || b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)),
  );

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
    );

  return (
    <>
      <div className="mb-6 grid gap-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Cari buku"
            placeholder="Cari judul atau penulis…"
            className="bg-card pl-9"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Kategori">
          <button type="button" className={chip(!kategori)} onClick={() => setCategory(null)}>
            Semua
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={chip(kategori === c)} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          Tidak ada buku yang cocok. Coba kata kunci atau kategori lain.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((book) => {
            const borrowed = mine.some((l) => l.bookId === book.id);
            const empty = book.stock <= 0;
            return (
              <li key={book.id} className="flex flex-col">
                <BookCover book={book} />
                <h2 className="mt-3 font-display text-lg leading-snug font-semibold">{book.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {book.author} · {book.year}
                </p>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{book.synopsis}</p>
                <div className="mt-auto pt-3">
                  <p
                    className={cn(
                      "mb-2 text-xs font-semibold",
                      empty ? "text-destructive" : "text-success-foreground",
                    )}
                  >
                    {empty ? "Sedang habis dipinjam" : `${book.stock} dari ${book.total} tersedia`}
                  </p>
                  <Button
                    className="w-full"
                    variant={borrowed ? "secondary" : "default"}
                    disabled={borrowed || empty}
                    aria-label={`Pinjam ${book.title}`}
                    onClick={() => {
                      const r = borrow(book.id);
                      if (r.ok)
                        toast.success(`"${book.title}" berhasil dipinjam`, {
                          description: `Kembalikan paling lambat ${formatDate(addDays(today, LOAN_DAYS))}.`,
                        });
                      else toast.error(r.reason);
                    }}
                  >
                    {borrowed ? "Sedang kamu pinjam" : "Pinjam"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
