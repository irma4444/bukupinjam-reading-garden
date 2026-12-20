import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ShieldCheck, UserRound } from "lucide-react";
import { Brand } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLibrary } from "@/hooks/use-library";
import type { User } from "@/lib/library";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Masuk – BukuPinjam" },
      {
        name: "description",
        content:
          "Masuk ke BukuPinjam untuk menjelajah katalog, meminjam buku, dan mengelola perpustakaan mini atau taman baca.",
      },
      { property: "og:title", content: "Masuk – BukuPinjam" },
      {
        property: "og:description",
        content: "Pinjam buku taman baca dengan mudah, kelola koleksi dan peminjaman di satu tempat.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

const DEMO = [
  { id: "u1", label: "Admin", desc: "Kelola buku dan peminjaman", icon: ShieldCheck },
  { id: "u2", label: "Anggota", desc: "Jelajahi katalog dan pinjam buku", icon: UserRound },
] as const;

function LoginPage() {
  const { ready, user, books, users, login, loginAs } = useLibrary();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const goHome = (u: User) => void navigate({ to: u.role === "admin" ? "/admin" : "/katalog" });

  useEffect(() => {
    if (ready && user) void navigate({ to: user.role === "admin" ? "/admin" : "/katalog" });
  }, [ready, user, navigate]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const u = login(email, password);
    if (u) goHome(u);
    else setError("Email atau kata sandi salah.");
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.1fr_1fr]">
      <section className="relative flex flex-col justify-between gap-12 overflow-hidden bg-sidebar px-6 py-8 text-sidebar-foreground sm:px-12 lg:py-12">
        <Brand />
        <div className="max-w-lg">
          <p className="text-sm font-semibold tracking-[0.2em] text-brand uppercase">
            Perpustakaan mini · Taman baca
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.1] font-semibold text-balance sm:text-5xl">
            Pinjam buku semudah mengambilnya dari rak.
          </h1>
          <p className="mt-5 text-lg text-sidebar-foreground/75">
            Lihat koleksi, pinjam selama 7 hari, dan pantau tanggal kembali. Pengelola mencatat
            semuanya tanpa buku tulis.
          </p>
        </div>
        <dl className="grid max-w-md grid-cols-3 gap-4 border-t border-sidebar-border pt-6">
          {[
            [books.length, "Judul buku"],
            [books.reduce((n, b) => n + b.total, 0), "Eksemplar"],
            [users.filter((u) => u.role === "client").length, "Anggota"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="text-xs text-sidebar-foreground/65">{label}</dt>
              <dd className="font-display text-3xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Masuk</h2>
          <p className="mt-1.5 text-muted-foreground">Pilih akun demo atau masuk dengan email.</p>

          <div className="mt-6 grid gap-3">
            {DEMO.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  const u = loginAs(d.id);
                  if (u) goHome(u);
                }}
                className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-brand hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <d.icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">Masuk sebagai {d.label}</span>
                  <span className="block truncate text-sm text-muted-foreground">{d.desc}</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            atau
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={onSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="sari@bukupinjam.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg">
              Masuk
            </Button>
          </form>

          <p className="mt-6 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
            Akun demo: <strong>admin@bukupinjam.id</strong> / admin123 dan{" "}
            <strong>sari@bukupinjam.id</strong> / anggota123. Semua data di sini adalah data contoh.
          </p>
        </div>
      </section>
    </div>
  );
}
