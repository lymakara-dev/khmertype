import { cn } from "@/lib/utils";
import { KBACH_CURL_SMALL, KBACH_CURL_SMALL_VIEWBOX } from "./kbach-paths";

const ROTATIONS = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * Eight kbach hien curls rotated in 45° steps around the center — a rosette.
 * Section mark and logo companion. Decorative only.
 */
export function Medallion({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox={KBACH_CURL_SMALL_VIEWBOX}
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {ROTATIONS.map((deg) => (
        <path
          key={deg}
          d={KBACH_CURL_SMALL}
          transform={`rotate(${deg} 32 32)`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
