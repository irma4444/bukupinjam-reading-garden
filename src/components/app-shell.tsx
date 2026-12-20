import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { BookOpen, BookMarked, LayoutDashboard, Library, LogOut, ClipboardList } from "lucide-react";
import { useLibrary } from "@/hooks/use-library";
import type { Role } from "@/lib/library";
import { Button } from "@/components/ui/button";

const NAV = {
  admin: [
    { to: "/admin", label: "Ringkasan", icon: LayoutDashboard },
    { to: "/admin/buku", label: "Kelola Buku", icon: Library },
    { to: "/admin/peminjaman", label: "Peminjaman", icon: ClipboardList },
  ],
  client: [
    { to: "/katalog", label: "Katalog", icon: Library },
    { to: "/pinjaman", label: "Pinjaman Saya", icon: BookMarked },
  ],
} as const;

export function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand text-brand-foreground">
        <BookOpen className="size-5" />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">BukuPinjam</span>
    </span>
  );
}

export function AppShell({
  role,
  title,
  subtitle,
  actions,
  children,
}: {
  role: Role;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { ready, user, logout } = useLibrary();
  const navigate = useNavigate();
  const allowed = ready && user?.role === role;

  useEffect(() => {
    if (!ready) return;
    if (!user) void navigate({ to: "/" });
    else if (user.role !== role) void navigate({ to: user.role === "admin" ? "/admin" : "/katalog" });
  }, [ready, user, role, navigate]);

  if (!allowed || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Memuat…
      </div>
    );
  }

  const linkClass =
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-foreground whitespace-nowrap";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
          <Brand />
          <Button
            variant="ghost"
            size="sm"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden"
            onClick={logout}
          >
            <LogOut className="size-4" /> Keluar
          </Button>
        </div>
        <nav aria-label="Menu utama" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {NAV[role].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className={linkClass}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-sidebar-border p-4 lg:block">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-sidebar-foreground/65">
            {user.role === "admin" ? "Admin perpustakaan" : "Anggota"}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
            onClick={logout}
          >
            <LogOut className="size-4" /> Keluar
          </Button>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-1.5 text-muted-foreground">{subtitle}</p>
            </div>
            {actions}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
