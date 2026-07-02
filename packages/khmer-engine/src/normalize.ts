/**
 * Canonical form used for all engine comparisons: NFC, with BOM/zero-width
 * no-break spaces removed. ZWJ/ZWNJ are preserved — they carry rendering
 * meaning in Khmer (e.g. suppressing subscript forms before shifters).
 */
export function normalizeText(text: string): string {
  return text.replace(/\uFEFF/gu, "").normalize("NFC");
}
