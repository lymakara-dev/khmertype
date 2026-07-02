import { describe, expect, it } from "vitest";
import { normalizeText } from "../src/normalize";

describe("normalizeText", () => {
  it("applies NFC composition", () => {
    const decomposed = "é"; // e + combining acute
    expect(normalizeText(decomposed)).toBe("é");
  });

  it("strips BOM / zero-width no-break space", () => {
    expect(normalizeText("﻿កា")).toBe("កា");
  });

  it("preserves ZWJ and ZWNJ (meaningful in Khmer)", () => {
    const text = "អ‌៊ី";
    expect(normalizeText(text)).toBe(text);
  });

  it("leaves already-normalized Khmer text unchanged", () => {
    const text = "ខ្ញុំរៀនវាយអក្សរខ្មែរ";
    expect(normalizeText(text)).toBe(text);
  });
});
