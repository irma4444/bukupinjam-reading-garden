import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLibrary } from "@/hooks/use-library";
import { formatDate, loanStatus, type LoanStatus } from "@/lib/library";
import { cn } from "@/lib/utils";

const FILTERS: Array<{ value: LoanStatus | undefined; label: string }> = [
  { value: undefined, label: "Semua" },
  { value: "dipinjam", label: "Dipinjam" },
  { value: "terlambat", label: "Terlambat" },
  { value: "dikembalikan", label: "Dikembalikan" },
];

export const Route = createFileRoute("/admin/peminjaman")({
  validateSearch: (search: Record<string, unknown>): { status?: string } => {
    const status = search["status"];
    return typeof status === "string" && status ? { status } : {};
  },
  head: () => ({
    meta: [
      { title: "Data Peminjaman – BukuPinjam" },
      { name: "description", content: "Daftar semua peminjaman buku beserta status dan tanggal jatuh temponya." },
      { property: "og:title", content: "Data Peminjaman – BukuPinjam" },
      { property: "og:description", content: "Catat pengembalian dan pantau buku yang terlambat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell role="admin" title="Peminjaman" subtitle="Semua catatan peminjaman dan pengembalian.">
      <Loans />
    </AppShell>
  ),
});

function Loans() {
  const { loans, books, users, today, giveBack } = useLibrary();
  const { status } = Route.useSearch();
  const rows = loans
    .map((loan) => ({ loan, status: loanStatus(loan, today) }))
    .filter((r) => !status || r.status === status);

  return (
    <>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Saring status">
        {FILTERS.map((f) => (
          <Link
            key={f.label}
            to="/admin/peminjaman"
            search={f.value ? { status: f.value } : {}}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              status === f.value || (!status && !f.value)
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Buku</TableHead>
              <TableHead>Peminjam</TableHead>
              <TableHead>Dipinjam</TableHead>
              <TableHead>Jatuh tempo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-5 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="p-8 text-center text-muted-foreground">
                  Tidak ada peminjaman dengan status ini.
                </TableCell>
              </TableRow>
            )}
            {rows.map(({ loan, status: s }) => {
              const title = books.find((b) => b.id === loan.bookId)?.title ?? "Buku sudah dihapus";
              return (
                <TableRow key={loan.id}>
                  <TableCell className="pl-5 font-medium">{title}</TableCell>
                  <TableCell>{users.find((u) => u.id === loan.userId)?.name}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(loan.borrowedAt)}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(loan.dueAt)}</TableCell>
                  <TableCell>
                    <StatusBadge status={s} />
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    {loan.returnedAt ? (
                      <span className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(loan.returnedAt)}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Tandai ${title} dikembalikan`}
                        onClick={() => {
                          const r = giveBack(loan.id);
                          if (r.ok) toast.success(`"${title}" ditandai sudah dikembalikan`);
                          else toast.error(r.reason);
                        }}
                      >
                        Tandai kembali
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
