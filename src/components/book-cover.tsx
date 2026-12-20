import { cn } from "@/lib/utils";
import { COVER_IMAGES } from "@/lib/covers";
import type { Book } from "@/lib/library";

const COVERS = ["bg-cover-1", "bg-cover-2", "bg-cover-3", "bg-cover-4", "bg-cover-5"];

export function BookCover({ book, size = "lg" }: { book: Book; size?: "sm" | "lg" }) {
  const small = size === "sm";
  const image = COVER_IMAGES[book.id];
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex shrink-0 flex-col justify-between overflow-hidden rounded-r-md rounded-l-xs text-cover-foreground shadow-book",
        COVERS[book.cover % COVERS.length],
        small ? "h-16 w-12 p-1.5" : "aspect-[3/4] w-full p-4",
      )}
    >
      {image && (
        <>
          <img
            src={image}
            alt=""
            width={600}
            height={800}
            loading="lazy"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          {!small && <span className="absolute inset-0 -z-10 bg-cover-shade" />}
        </>
      )}
      <span className="absolute inset-y-0 left-0 w-1.5 bg-foreground/20" />
      {!small && (
        <>
          <span className="pl-2 text-[10px] font-semibold tracking-[0.18em] uppercase opacity-90">
            {book.category}
          </span>
          <div className="pl-2">
            <p className="font-display text-lg leading-tight font-semibold text-balance">
              {book.title}
            </p>
            <p className="mt-2 text-xs opacity-90">{book.author}</p>
          </div>
        </>
      )}
      {small && !image && (
        <span className="mt-auto pl-1.5 font-display text-[9px] leading-tight font-semibold">
          {book.title.slice(0, 14)}
        </span>
      )}
    </div>
  );
}
