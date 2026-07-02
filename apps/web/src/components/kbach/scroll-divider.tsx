import { cn } from "@/lib/utils";
import { KBACH_CURL_SMALL, KBACH_CURL_SMALL_VIEWBOX } from "./kbach-paths";
import { Medallion } from "./medallion";

/**
 * Horizontal running-scroll divider. Default: a centered medallion flanked by
 * hairline rules. Ornate: a repeating row of small curls (frieze).
 */
export function ScrollDivider({
  variant = "default",
  className,
}: {
  variant?: "default" | "ornate";
  className?: string;
}) {
  if (variant === "ornate") {
    return (
      <div
        className={cn("flex items-center justify-center gap-0.5 text-ochre", className)}
        aria-hidden="true"
      >
        {Array.from({ length: 13 }, (_, i) => (
          <svg
            key={i}
            viewBox={KBACH_CURL_SMALL_VIEWBOX}
            className="size-7 flex-none"
            aria-hidden="true"
          >
            <path
              d={KBACH_CURL_SMALL}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </div>
    );
  }
  return (
    <div className={cn("flex items-center gap-4", className)} aria-hidden="true">
      <span className="h-px flex-1 bg-sand-300" />
      <Medallion size={22} className="text-ochre" />
      <span className="h-px flex-1 bg-sand-300" />
    </div>
  );
}
