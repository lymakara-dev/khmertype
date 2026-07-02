"use client";

import { cn } from "@/lib/utils";
import { FINGER_LABELS, NIDA_ROWS, findKeyFor } from "./layout-nida";
import type { Finger, KeyDef } from "./layout-nida";

const FINGER_TINTS: Record<Finger, string> = {
  l5: "bg-rose-500/10 dark:bg-rose-400/10",
  l4: "bg-amber-500/10 dark:bg-amber-400/10",
  l3: "bg-lime-500/10 dark:bg-lime-400/10",
  l2: "bg-sky-500/10 dark:bg-sky-400/10",
  r2: "bg-violet-500/10 dark:bg-violet-400/10",
  r3: "bg-lime-500/10 dark:bg-lime-400/10",
  r4: "bg-amber-500/10 dark:bg-amber-400/10",
  r5: "bg-rose-500/10 dark:bg-rose-400/10",
  thumb: "bg-muted",
};

interface KeyboardProps {
  /** Next code point the learner must produce (highlights its key). */
  nextChar: string | null;
  /** Highlight Backspace instead of a character key. */
  needsBackspace?: boolean;
  className?: string;
}

export function Keyboard({ nextChar, needsBackspace = false, className }: KeyboardProps) {
  const match = nextChar !== null ? findKeyFor(nextChar) : null;
  const activeCode = needsBackspace ? "Backspace" : (match?.key.code ?? null);
  const shiftActive = match?.shifted ?? false;

  return (
    <div className={cn("select-none", className)} aria-label="Khmer NiDA keyboard">
      <div className="flex flex-col gap-1.5 rounded-xl border bg-card p-2 shadow-sm sm:p-3">
        {NIDA_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1.5">
            {row.map((key) => (
              <Key
                key={key.code}
                def={key}
                active={key.code === activeCode || (shiftActive && key.code.startsWith("Shift"))}
                showShift={shiftActive}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="mt-2 min-h-5 text-center text-sm text-muted-foreground" aria-live="polite">
        {needsBackspace
          ? "Press Backspace to fix the mistake"
          : match !== null
            ? `${FINGER_LABELS[match.key.finger]}${match.shifted ? " + Shift" : ""}`
            : " "}
      </p>
    </div>
  );
}

function Key({ def, active, showShift }: { def: KeyDef; active: boolean; showShift: boolean }) {
  const display = showShift && def.shift !== null ? def.shift : def.base;
  return (
    <div
      data-active={active || undefined}
      className={cn(
        "relative flex h-10 flex-1 items-center justify-center rounded-md border text-sm transition-colors sm:h-12",
        FINGER_TINTS[def.finger],
        active && "border-primary bg-primary text-primary-foreground shadow-md",
      )}
      style={{ flexGrow: def.width ?? 1 }}
    >
      {display !== null && display.trim() !== "" ? (
        <span className="font-khmer text-base leading-none sm:text-lg">{display}</span>
      ) : (
        <span className="text-[10px] uppercase tracking-wide opacity-70">{def.label}</span>
      )}
      {def.base !== null && (
        <span className="absolute top-0.5 left-1 hidden text-[9px] uppercase opacity-40 sm:block">
          {def.label}
        </span>
      )}
    </div>
  );
}
