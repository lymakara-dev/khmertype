"use client";

import { cn } from "@/lib/utils";
import { FINGER_LABELS, NIDA_ROWS, findKeyFor } from "./layout-nida";
import type { Finger, KeyDef } from "./layout-nida";

// Finger-zone tints stay inside the kbach palette: terracotta / ochre / jade at low alpha.
const FINGER_TINTS: Record<Finger, string> = {
  l5: "bg-terracotta/10",
  l4: "bg-ochre/10",
  l3: "bg-jade/10",
  l2: "bg-sand-300/40",
  r2: "bg-sand-300/40",
  r3: "bg-jade/10",
  r4: "bg-ochre/10",
  r5: "bg-terracotta/10",
  thumb: "bg-muted",
};

/** Row index of the home row in NIDA_ROWS (numbers, top, home, bottom, space). */
const HOME_ROW_INDEX = 2;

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
                isHomeRow={rowIndex === HOME_ROW_INDEX}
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

function Key({
  def,
  active,
  showShift,
  isHomeRow,
}: {
  def: KeyDef;
  active: boolean;
  showShift: boolean;
  isHomeRow: boolean;
}) {
  const display = showShift && def.shift !== null ? def.shift : def.base;
  // Zero-width characters (e.g. the spacebar's ZWSP) survive trim(); treat them
  // as blank so the key falls back to its "Space" legend rather than a gap.
  const glyph = display?.replace(/[​‌‍]/g, "").trim() ?? "";
  const isLabelKey = def.base === null;
  return (
    <div
      data-active={active || undefined}
      className={cn(
        "relative flex h-10 flex-1 items-center justify-center rounded-md border text-sm transition-colors sm:h-12",
        isLabelKey ? "bg-secondary" : FINGER_TINTS[def.finger],
        isHomeRow && !active && "border-b-[3px] border-b-ochre",
        active &&
          "border-terracotta-700 bg-primary text-primary-foreground shadow-[0_2px_6px_rgba(180,83,43,.35)]",
      )}
      style={{ flexGrow: def.width ?? 1 }}
    >
      {glyph !== "" ? (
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
