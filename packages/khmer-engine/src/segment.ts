import { COENG, ZWJ, ZWNJ, isKhmerDependentVowel, isKhmerSign } from "./unicode.js";

const segmenter: Intl.Segmenter | null =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("km", { granularity: "grapheme" })
    : null;

/**
 * Split text into user-perceived characters, keeping Khmer clusters
 * (base + coeng subscripts + dependent vowels + signs + ZWJ/ZWNJ) intact.
 *
 * UAX #29 default grapheme rules split Khmer coeng stacks — U+17D2 is
 * GCB=Extend but the consonant after it starts a new default cluster
 * (Khmer has no InCB=Linker tailoring). So Intl.Segmenter output must be
 * post-processed: any segment ending in coeng or a joiner absorbs the
 * following segment.
 */
export function segmentGraphemes(text: string): string[] {
  if (text.length === 0) return [];
  if (segmenter === null) return segmentGraphemesFallback(text);
  const raw: string[] = [];
  for (const { segment } of segmenter.segment(text)) raw.push(segment);
  return mergeCoengClusters(raw);
}

/**
 * Manual segmentation for environments without Intl.Segmenter.
 * Khmer-accurate; for other scripts it approximates a cluster as a base
 * code point plus trailing combining marks.
 */
export function segmentGraphemesFallback(text: string): string[] {
  const out: string[] = [];
  let current = "";
  let lastCp = -1;
  for (const ch of text) {
    const cp = ch.codePointAt(0) as number;
    if (current === "" || extendsCluster(cp) || joinsNext(lastCp)) {
      current += ch;
    } else {
      out.push(current);
      current = ch;
    }
    lastCp = cp;
  }
  if (current !== "") out.push(current);
  return out;
}

function mergeCoengClusters(segments: string[]): string[] {
  const out: string[] = [];
  for (const segment of segments) {
    const prev = out.length > 0 ? (out[out.length - 1] as string) : undefined;
    if (prev !== undefined && joinsNext(lastCodePoint(prev))) {
      out[out.length - 1] = prev + segment;
    } else {
      out.push(segment);
    }
  }
  return out;
}

/** A cluster ending in coeng or a joiner is incomplete: it claims the next segment. */
function joinsNext(cp: number): boolean {
  return cp === COENG || cp === ZWJ || cp === ZWNJ;
}

function extendsCluster(cp: number): boolean {
  if (isKhmerDependentVowel(cp) || isKhmerSign(cp)) return true;
  if (cp === COENG || cp === ZWJ || cp === ZWNJ) return true;
  return isCombiningMark(cp);
}

function isCombiningMark(cp: number): boolean {
  return /\p{M}/u.test(String.fromCodePoint(cp));
}

function lastCodePoint(s: string): number {
  // All join-relevant characters (coeng, ZWJ, ZWNJ) are BMP, so a trailing
  // low surrogate from an astral char simply won't match them.
  return s.charCodeAt(s.length - 1);
}
