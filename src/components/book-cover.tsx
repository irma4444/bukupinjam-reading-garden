import { cn } from "@/lib/utils";
import type { Book } from "@/lib/library";

const COVERS = ["bg-cover-1", "bg-cover-2", "bg-cover-3", "bg-cover-4", "bg-cover-5"];

export function BookCover({ book, size = "lg" }: { book: Book; size?: "sm" | "lg" }) {
  const small = size === "sm";
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 flex-col justify-between overflow-hidden rounded-r-md rounded-l-xs text-cover-foreground shadow-book",
        COVERS[book.cover % COVERS.length],
        small ? "h-16 w-12 p-1.5" : "aspect-[3/4] w-full p-4",
      )}
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-foreground/20" />
      {!small && (
        <>
          <span className="pl-2 text-[10px] font-semibold tracking-[0.18em] uppercase opacity-80">
            {book.category}
          </span>
          <div className="pl-2">
            <p className="font-display text-lg leading-tight font-semibold text-balance">
              {book.title}
            </p>
            <p className="mt-2 text-xs opacity-85">{book.author}</p>
          </div>
        </>
      )}
      {small && (
        <span className="mt-auto pl-1.5 font-display text-[9px] leading-tight font-semibold">
          {book.title.slice(0, 14)}
        </span>
      )}
    </div>
  );
}
