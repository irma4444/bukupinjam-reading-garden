import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, BookCopy, BookMarked, Library } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLibrary } from "@/hooks/use-library";
import { activeLoansOf, daysBetween, formatDate, loanStatus } from "@/lib/library";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Ringkasan Admin – BukuPinjam" },
      { name: "description", content: "Ringkasan koleksi, peminjaman aktif, keterlambatan, dan anggota taman baca." },
      { property: "og:title", content: "Ringkasan Admin – BukuPinjam" },
      { property: "og:description", content: "Pantau koleksi dan peminjaman perpustakaan mini dalam satu layar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell role="admin" title="Ringkasan" subtitle="Kondisi taman baca hari ini.">
      <Dashboard />
    </AppShell>
  ),
});

function Dashboard() {
  const { books, loans, users, today } = useLibrary();
  const active = loans.filter((l) => !l.returnedAt);
  const late = active.filter((l) => loanStatus(l, today) === "terlambat");
  const members = users.filter((u) => u.role === "client");
  const stats = [
    { label: "Judul buku", value: books.length, icon: Library },
    { label: "Eksemplar tersedia", value: books.reduce((n, b) => n + b.stock, 0), icon: BookCopy },
    { label: "Sedang dipinjam", value: active.length, icon: BookMarked },
    { label: "Terlambat", value: late.length, icon: AlertTriangle },
  ];

  return (
    <div className="grid gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-5">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <s.icon className="size-4 shrink-0 text-brand" />
              <span className="truncate">{s.label}</span>
            </dt>
            <dd className="mt-2 font-display text-4xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 xl:grid-cols-2">
        <section aria-labelledby="terlambat" className="rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b p-5">
            <h2 id="terlambat" className="font-display text-xl font-semibold">
              Perlu ditindaklanjuti
            </h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/peminjaman">Semua peminjaman</Link>
            </Button>
          </div>
          {late.length === 0 ? (
            <p className="p-5 text-muted-foreground">Tidak ada buku yang terlambat.</p>
          ) : (
            <ul className="divide-y">
              {late.map((loan) => (
                <li key={loan.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-5">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {books.find((b) => b.id === loan.bookId)?.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {users.find((u) => u.id === loan.userId)?.name} · jatuh tempo {formatDate(loan.dueAt)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-destructive">
                    {daysBetween(loan.dueAt, today)} hari
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="anggota" className="rounded-xl border bg-card">
          <div className="border-b p-5">
            <h2 id="anggota" className="font-display text-xl font-semibold">
              Anggota
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Nama</TableHead>
                <TableHead>Bergabung</TableHead>
                <TableHead className="pr-5 text-right">Pinjaman aktif</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => {
                const mine = activeLoansOf(loans, m.id);
                const isLate = mine.some((l) => loanStatus(l, today) === "terlambat");
                return (
                  <TableRow key={m.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.email}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(m.joined)}</TableCell>
                    <TableCell className="pr-5 text-right">
                      <span className="inline-flex items-center gap-2">
                        {isLate && <StatusBadge status="terlambat" />}
                        <span className="font-semibold">{mine.length}</span>
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </section>
      </div>
    </div>
  );
}
