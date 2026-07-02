/**
 * Khmer Unicode block predicates (U+1780–U+17FF, symbols U+19E0–U+19FF).
 * All Khmer characters are BMP code points.
 */

export const COENG = 0x17d2;
export const ZWNJ = 0x200c;
export const ZWJ = 0x200d;

/** Consonants ក (U+1780) … អ (U+17A2). */
export function isKhmerConsonant(cp: number): boolean {
  return cp >= 0x1780 && cp <= 0x17a2;
}

/** Independent vowels ឥ (U+17A5) … ឳ (U+17B3). */
export function isKhmerIndependentVowel(cp: number): boolean {
  return cp >= 0x17a5 && cp <= 0x17b3;
}

/**
 * Dependent vowels ា (U+17B6) … ៅ (U+17C5), plus the deprecated invisible
 * vowels U+17B4/U+17B5 which are still combining marks.
 */
export function isKhmerDependentVowel(cp: number): boolean {
  return cp >= 0x17b4 && cp <= 0x17c5;
}

/**
 * Signs and diacritics: nikahit ំ, reahmuk ះ, shifters ៉/៊, bantoc ់, robat ៌,
 * toandakhiat ៍ … viriam (U+17C6–U+17D1) and atthacan ៝ (U+17DD).
 */
export function isKhmerSign(cp: number): boolean {
  return (cp >= 0x17c6 && cp <= 0x17d1) || cp === 0x17dd;
}

/** Khmer digits ០ (U+17E0) … ៩ (U+17E9). */
export function isKhmerDigit(cp: number): boolean {
  return cp >= 0x17e0 && cp <= 0x17e9;
}

/** Any code point in the Khmer or Khmer Symbols blocks. */
export function isKhmer(cp: number): boolean {
  return (cp >= 0x1780 && cp <= 0x17ff) || (cp >= 0x19e0 && cp <= 0x19ff);
}
