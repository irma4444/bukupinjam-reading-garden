import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { BookCover } from "@/components/book-cover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useLibrary } from "@/hooks/use-library";
import { CATEGORIES, type Book } from "@/lib/library";

export const Route = createFileRoute("/admin/buku")({
  head: () => ({
    meta: [
      { title: "Kelola Buku – BukuPinjam" },
      { name: "description", content: "Tambah, ubah, dan hapus koleksi buku perpustakaan mini." },
      { property: "og:title", content: "Kelola Buku – BukuPinjam" },
      { property: "og:description", content: "Atur koleksi dan jumlah eksemplar buku taman baca." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ManageBooks,
});

type Editing = { mode: "new" } | { mode: "edit"; book: Book } | null;

function ManageBooks() {
  const [editing, setEditing] = useState<Editing>(null);
  const [removing, setRemoving] = useState<Book | null>(null);
  const { books, deleteBook } = useLibrary();

  return (
    <AppShell
      role="admin"
      title="Kelola buku"
      subtitle={`${books.length} judul dalam koleksi.`}
      actions={
        <Button onClick={() => setEditing({ mode: "new" })}>
          <Plus className="size-4" /> Tambah buku
        </Button>
      }
    >
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Buku</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Tahun</TableHead>
              <TableHead>Tersedia</TableHead>
              <TableHead className="pr-5 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {books.map((book) => (
              <TableRow key={book.id}>
                <TableCell className="pl-5">
                  <div className="flex min-w-48 items-center gap-3">
                    <BookCover book={book} size="sm" />
                    <div className="min-w-0">
                      <p className="font-medium">{book.title}</p>
                      <p className="text-sm text-muted-foreground">{book.author}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{book.category}</TableCell>
                <TableCell>{book.year}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <span className={book.stock === 0 ? "font-semibold text-destructive" : "font-semibold"}>
                    {book.stock}
                  </span>
                  <span className="text-muted-foreground"> / {book.total}</span>
                </TableCell>
                <TableCell className="pr-5 text-right whitespace-nowrap">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Ubah ${book.title}`}
                    onClick={() => setEditing({ mode: "edit", book })}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus ${book.title}`}
                    onClick={() => setRemoving(book)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          {editing && (
            <BookForm
              key={editing.mode === "edit" ? editing.book.id : "new"}
              book={editing.mode === "edit" ? editing.book : null}
              onDone={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus "{removing?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Buku ini akan hilang dari katalog. Tindakan ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!removing) return;
                const r = deleteBook(removing.id);
                if (r.ok) toast.success(`"${removing.title}" dihapus`);
                else toast.error(r.reason);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}

function BookForm({ book, onDone }: { book: Book | null; onDone: () => void }) {
  const { saveBook } = useLibrary();
  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [category, setCategory] = useState<string>(book?.category ?? CATEGORIES[0]);
  const [year, setYear] = useState(String(book?.year ?? 2024));
  const [total, setTotal] = useState(String(book?.total ?? 1));
  const [synopsis, setSynopsis] = useState(book?.synopsis ?? "");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input = { title: title.trim(), author: author.trim(), category, year: Number(year), total: Number(total), synopsis: synopsis.trim() };
    const r = book ? saveBook(input, book.id) : saveBook(input);
    if (!r.ok) return void toast.error(r.reason);
    toast.success(book ? "Perubahan disimpan" : `"${input.title}" ditambahkan ke koleksi`);
    onDone();
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="font-display text-2xl">{book ? "Ubah buku" : "Tambah buku"}</DialogTitle>
        <DialogDescription>Lengkapi data buku untuk katalog.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor="judul">Judul</Label>
        <Input id="judul" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="penulis">Penulis</Label>
        <Input id="penulis" value={author} onChange={(e) => setAuthor(e.target.value)} required maxLength={80} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-1.5">
          <Label htmlFor="kategori">Kategori</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="kategori" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="tahun">Tahun terbit</Label>
          <Input id="tahun" type="number" min={1800} max={2100} value={year} onChange={(e) => setYear(e.target.value)} required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="eksemplar">Jumlah eksemplar</Label>
          <Input id="eksemplar" type="number" min={1} max={99} value={total} onChange={(e) => setTotal(e.target.value)} required />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="sinopsis">Sinopsis singkat</Label>
        <Textarea id="sinopsis" rows={3} value={synopsis} onChange={(e) => setSynopsis(e.target.value)} maxLength={300} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit">Simpan</Button>
      </DialogFooter>
    </form>
  );
}
