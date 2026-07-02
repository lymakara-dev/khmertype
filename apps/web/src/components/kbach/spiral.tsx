import { cn } from "@/lib/utils";
import { KBACH_CURL, KBACH_CURL_VIEWBOX } from "./kbach-paths";

/**
 * A single kbach hien curl. Decorative only — color follows `currentColor`,
 * so set it with a text-* class (defaults to the surrounding text color).
 */
export function Spiral({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox={KBACH_CURL_VIEWBOX}
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d={KBACH_CURL}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
