import { cn } from "@/lib/utils";
import type { LoanStatus } from "@/lib/library";

const LABEL: Record<LoanStatus, string> = {
  dipinjam: "Dipinjam",
  terlambat: "Terlambat",
  dikembalikan: "Dikembalikan",
};
const STYLE: Record<LoanStatus, string> = {
  dipinjam: "bg-warning/15 text-warning-foreground",
  terlambat: "bg-destructive/12 text-destructive",
  dikembalikan: "bg-success/15 text-success-foreground",
};

export function StatusBadge({ status }: { status: LoanStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        STYLE[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {LABEL[status]}
    </span>
  );
}
