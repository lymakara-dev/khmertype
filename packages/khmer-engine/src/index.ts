export { segmentGraphemes, segmentGraphemesFallback } from "./segment.js";
export { normalizeText } from "./normalize.js";
export { compareText } from "./compare.js";
export type { ClusterComparison, ClusterStatus, ComparisonResult } from "./compare.js";
export { TypingSessionEngine } from "./session.js";
export type { SessionState } from "./session.js";
export { computeMetrics } from "./metrics.js";
export type { SessionMetrics } from "./metrics.js";
export {
  COENG,
  ZWJ,
  ZWNJ,
  isKhmer,
  isKhmerConsonant,
  isKhmerDependentVowel,
  isKhmerDigit,
  isKhmerIndependentVowel,
  isKhmerSign,
} from "./unicode.js";
