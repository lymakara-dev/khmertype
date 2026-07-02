import { describe, expect, it } from "vitest";
import { segmentGraphemes, segmentGraphemesFallback } from "../src/segment";

// Run every fixture against both the Intl.Segmenter path and the manual
// fallback so environments without Intl.Segmenter behave identically.
const implementations = [
  ["segmentGraphemes (Intl.Segmenter)", segmentGraphemes],
  ["segmentGraphemesFallback", segmentGraphemesFallback],
] as const;

describe.each(implementations)("%s", (_name, segment) => {
  it("keeps a consonant + dependent vowel together", () => {
    expect(segment("កា")).toEqual(["កា"]);
  });

  it("keeps coeng subscript stacks together", () => {
    // ស្ត្រី = ស + ្ត + ្រ + ី — one user-perceived character
    expect(segment("ស្ត្រី")).toEqual(["ស្ត្រី"]);
  });

  it("segments a word into clusters", () => {
    expect(segment("កម្ពុជា")).toEqual(["ក", "ម្ពុ", "ជា"]);
  });

  it("handles shifters and nikahit", () => {
    expect(segment("ខ្ញុំ")).toEqual(["ខ្ញុំ"]);
  });

  it("does not over-merge after a completed subscript", () => {
    expect(segment("អ្នក")).toEqual(["អ្ន", "ក"]);
  });

  it("keeps triisap shifter with its base", () => {
    expect(segment("ប៊ិច")).toEqual(["ប៊ិ", "ច"]);
  });

  it("handles independent vowels and signs", () => {
    expect(segment("ឲ្យ")).toEqual(["ឲ្យ"]);
  });

  it("handles Khmer digits as single clusters", () => {
    expect(segment("១២៣")).toEqual(["១", "២", "៣"]);
  });

  it("handles mixed Khmer and Latin", () => {
    expect(segment("Khmer ភាសា")).toEqual(["K", "h", "m", "e", "r", " ", "ភា", "សា"]);
  });

  it("keeps ZWNJ inside a cluster", () => {
    // ZWNJ before triisap suppresses subscript rendering; still one cluster
    const text = "អ‌៊ី";
    expect(segment(text)).toEqual([text]);
  });

  it("keeps a dangling coeng attached to its base", () => {
    expect(segment("ស្")).toEqual(["ស្"]);
  });

  it("returns [] for empty string", () => {
    expect(segment("")).toEqual([]);
  });

  it("segments a full sentence without dropping characters", () => {
    const sentence = "ខ្ញុំរៀនវាយអក្សរខ្មែរ";
    const clusters = segment(sentence);
    expect(clusters.join("")).toBe(sentence);
    expect(clusters).toEqual(["ខ្ញុំ", "រៀ", "ន", "វា", "យ", "អ", "ក្ស", "រ", "ខ្មែ", "រ"]);
  });
});
