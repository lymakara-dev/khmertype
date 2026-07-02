import { cn } from "@/lib/utils";
import { Spiral } from "./spiral";

/**
 * One curl anchored in a card corner. Purely decorative: absolutely
 * positioned, low opacity, never placed under Khmer reading text.
 * The parent needs `relative overflow-hidden`.
 */
export function CornerOrnament({ size = 120, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute -top-4 -right-4 text-ochre opacity-[.12]",
        className,
      )}
      aria-hidden="true"
    >
      <Spiral size={size} />
    </span>
  );
}
