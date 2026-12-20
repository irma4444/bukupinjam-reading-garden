import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  borrowBook,
  createSeed,
  deleteBook as deleteBookFn,
  returnLoan,
  saveBook as saveBookFn,
  toISODate,
  type BookInput,
  type LibraryData,
  type Result,
  type User,
} from "@/lib/library";

type Outcome = { ok: true } | { ok: false; reason: string };

interface LibraryContextValue extends LibraryData {
  ready: boolean;
  today: string;
  user: User | null;
  login: (email: string, password: string) => User | null;
  loginAs: (userId: string) => User | null;
  logout: () => void;
  borrow: (bookId: string) => Outcome;
  giveBack: (loanId: string) => Outcome;
  saveBook: (input: BookInput, id?: string) => Outcome;
  deleteBook: (id: string) => Outcome;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);
const SESSION_KEY = "bukupinjam-demo-user";

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [today] = useState(() => toISODate(new Date()));
  const [data, setData] = useState<LibraryData>(() => createSeed(today));
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUserId(window.sessionStorage.getItem(SESSION_KEY));
    setReady(true);
  }, []);

  const user = useMemo(() => data.users.find((u) => u.id === userId) ?? null, [data.users, userId]);

  const signIn = useCallback((u: User | undefined) => {
    if (!u) return null;
    window.sessionStorage.setItem(SESSION_KEY, u.id);
    setUserId(u.id);
    return u;
  }, []);

  const apply = useCallback((result: Result): Outcome => {
    if (!result.ok) return result;
    setData(result.data);
    return { ok: true };
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({
      ...data,
      ready,
      today,
      user,
      login: (email, password) =>
        signIn(
          data.users.find(
            (u) => u.email === email.trim().toLowerCase() && u.password === password,
          ),
        ),
      loginAs: (id) => signIn(data.users.find((u) => u.id === id)),
      logout: () => {
        window.sessionStorage.removeItem(SESSION_KEY);
        setUserId(null);
      },
      borrow: (bookId) =>
        user
          ? apply(borrowBook(data, bookId, user.id, today, `l${Date.now()}`))
          : { ok: false, reason: "Silakan masuk dulu." },
      giveBack: (loanId) => apply(returnLoan(data, loanId, today)),
      saveBook: (input, id) => apply(saveBookFn(data, input, id ?? `b${Date.now()}`, !id)),
      deleteBook: (id) => apply(deleteBookFn(data, id)),
    }),
    [data, ready, today, user, signIn, apply],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary harus dipakai di dalam LibraryProvider");
  return ctx;
}
