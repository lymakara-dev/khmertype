/**
 * NiDA Khmer Unicode keyboard layout (the Cambodian national standard),
 * mapped over a US-physical QWERTY frame.
 *
 * Notable NiDA quirks:
 * - `j` types the coeng (U+17D2), which combines with the next consonant to
 *   form its subscript.
 * - The spacebar types a zero-width space (U+200B), the invisible intra-phrase
 *   word boundary Khmer uses instead of a visible gap; a breaking space
 *   (U+0020) is Shift+Space. Lesson texts use breaking spaces, so the on-screen
 *   guide highlights Shift+Space for them.
 */

export type Finger = "l5" | "l4" | "l3" | "l2" | "r2" | "r3" | "r4" | "r5" | "thumb";

export interface KeyDef {
  /** KeyboardEvent.code for the physical key. */
  code: string;
  /** QWERTY legend to help locate the physical key. */
  label: string;
  /** Character produced unshifted, or null for pure modifiers. */
  base: string | null;
  /** Character produced with Shift. */
  shift: string | null;
  finger: Finger;
  /** Relative visual width (1 = a letter key). */
  width?: number;
}

const k = (
  code: string,
  label: string,
  base: string | null,
  shift: string | null,
  finger: Finger,
  width?: number,
): KeyDef =>
  width === undefined
    ? { code, label, base, shift, finger }
    : { code, label, base, shift, finger, width };

export const NIDA_ROWS: KeyDef[][] = [
  [
    k("Backquote", "`", "«", "»", "l5"),
    k("Digit1", "1", "១", "!", "l5"),
    k("Digit2", "2", "២", "ៗ", "l4"),
    k("Digit3", "3", "៣", '"', "l3"),
    k("Digit4", "4", "៤", "៛", "l2"),
    k("Digit5", "5", "៥", "%", "l2"),
    k("Digit6", "6", "៦", "៍", "r2"),
    k("Digit7", "7", "៧", "័", "r2"),
    k("Digit8", "8", "៨", "៏", "r3"),
    k("Digit9", "9", "៩", "(", "r4"),
    k("Digit0", "0", "០", ")", "r5"),
    k("Minus", "-", "ឥ", "៌", "r5"),
    k("Equal", "=", "ឲ", "=", "r5"),
    k("Backspace", "⌫", null, null, "r5", 2),
  ],
  [
    k("Tab", "Tab", null, null, "l5", 1.5),
    k("KeyQ", "Q", "ឆ", "ឈ", "l5"),
    k("KeyW", "W", "ឹ", "ឺ", "l4"),
    k("KeyE", "E", "េ", "ែ", "l3"),
    k("KeyR", "R", "រ", "ឬ", "l2"),
    k("KeyT", "T", "ត", "ទ", "l2"),
    k("KeyY", "Y", "យ", "ួ", "r2"),
    k("KeyU", "U", "ុ", "ូ", "r2"),
    k("KeyI", "I", "ិ", "ី", "r3"),
    k("KeyO", "O", "ោ", "ៅ", "r4"),
    k("KeyP", "P", "ផ", "ភ", "r5"),
    k("BracketLeft", "[", "ៀ", "ឿ", "r5"),
    k("BracketRight", "]", "ឪ", "ឧ", "r5"),
    k("Backslash", "\\", "ឮ", "ឭ", "r5", 1.5),
  ],
  [
    k("CapsLock", "Caps", null, null, "l5", 1.8),
    k("KeyA", "A", "ា", "ាំ", "l5"),
    k("KeyS", "S", "ស", "ៃ", "l4"),
    k("KeyD", "D", "ដ", "ឌ", "l3"),
    k("KeyF", "F", "ថ", "ធ", "l2"),
    k("KeyG", "G", "ង", "អ", "l2"),
    k("KeyH", "H", "ហ", "ះ", "r2"),
    k("KeyJ", "J", "្", "ញ", "r2"),
    k("KeyK", "K", "ក", "គ", "r3"),
    k("KeyL", "L", "ល", "ឡ", "r4"),
    k("Semicolon", ";", "ើ", "ោះ", "r5"),
    k("Quote", "'", "់", "៉", "r5"),
    k("Enter", "⏎", null, null, "r5", 2),
  ],
  [
    k("ShiftLeft", "Shift", null, null, "l5", 2.3),
    k("KeyZ", "Z", "ឋ", "ឍ", "l5"),
    k("KeyX", "X", "ខ", "ឃ", "l4"),
    k("KeyC", "C", "ច", "ជ", "l3"),
    k("KeyV", "V", "វ", "េះ", "l2"),
    k("KeyB", "B", "ប", "ព", "l2"),
    k("KeyN", "N", "ន", "ណ", "r2"),
    k("KeyM", "M", "ម", "ំ", "r2"),
    k("Comma", ",", "ុំ", "ុះ", "r3"),
    k("Period", ".", "។", "៕", "r4"),
    k("Slash", "/", "៊", "?", "r5"),
    k("ShiftRight", "Shift", null, null, "r5", 2.3),
  ],
  [k("Space", "Space", "​", " ", "thumb", 9)],
];

export interface KeyMatch {
  key: KeyDef;
  shifted: boolean;
}

const lookup = new Map<string, KeyMatch>();
for (const row of NIDA_ROWS) {
  for (const key of row) {
    if (key.base !== null && !lookup.has(key.base)) lookup.set(key.base, { key, shifted: false });
    if (key.shift !== null && !lookup.has(key.shift)) lookup.set(key.shift, { key, shifted: true });
  }
}

/**
 * Find the key (and shift state) that produces a character. Multi-codepoint
 * outputs like ាំ are matched as a whole; unknown characters return null.
 */
export function findKeyFor(char: string): KeyMatch | null {
  return lookup.get(char) ?? null;
}

/** Human-readable finger names for the on-screen legend. */
export const FINGER_LABELS: Record<Finger, string> = {
  l5: "Left pinky",
  l4: "Left ring",
  l3: "Left middle",
  l2: "Left index",
  r2: "Right index",
  r3: "Right middle",
  r4: "Right ring",
  r5: "Right pinky",
  thumb: "Thumb",
};
