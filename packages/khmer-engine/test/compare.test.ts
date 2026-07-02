import { describe, expect, it } from "vitest";
import { compareText } from "../src/compare";

describe("compareText", () => {
  it("marks everything correct for identical text", () => {
    const result = compareText("កម្ពុជា", "កម្ពុជា");
    expect(result.clusters.map((c) => c.status)).toEqual(["correct", "correct", "correct"]);
    expect(result.correct).toBe(3);
    expect(result.incorrect).toBe(0);
    expect(result.extra).toBe(0);
    expect(result.remaining).toBe(0);
    expect(result.complete).toBe(true);
  });

  it("treats NFC-equivalent input as correct", () => {
    expect(compareText("café", "café").complete).toBe(true);
  });

  it("marks untyped clusters as pending", () => {
    const result = compareText("កម្ពុជា", "ក");
    expect(result.clusters.map((c) => c.status)).toEqual(["correct", "pending", "pending"]);
    expect(result.remaining).toBe(2);
    expect(result.complete).toBe(false);
  });

  it("marks mismatched clusters as incorrect", () => {
    const result = compareText("កម្ពុជា", "កមជា");
    expect(result.clusters[0]).toEqual({ target: "ក", typed: "ក", status: "correct" });
    expect(result.clusters[1]).toEqual({ target: "ម្ពុ", typed: "ម", status: "incorrect" });
    expect(result.clusters[2]).toEqual({ target: "ជា", typed: "ជា", status: "correct" });
    expect(result.incorrect).toBe(1);
    expect(result.complete).toBe(false);
  });

  it("does not credit a bare consonant against a cluster with subscripts", () => {
    // Typing ស alone must show incorrect-in-progress vs ស្ត្រី? No — while the
    // user is mid-cluster the last typed cluster is a prefix; the comparison
    // is per completed snapshot, so ស vs ស្ត្រី is simply incorrect until the
    // full cluster is composed. The UI treats the final in-progress cluster
    // separately; the engine reports plain status.
    const result = compareText("ស្ត្រី", "ស");
    expect(result.clusters[0]?.status).toBe("incorrect");
  });

  it("marks typed overrun as extra", () => {
    const result = compareText("ក", "កខ");
    expect(result.clusters.map((c) => c.status)).toEqual(["correct", "extra"]);
    expect(result.extra).toBe(1);
    expect(result.complete).toBe(false);
    expect(result.clusters[1]).toEqual({ target: null, typed: "ខ", status: "extra" });
  });

  it("handles empty typed text", () => {
    const result = compareText("កា", "");
    expect(result.clusters.map((c) => c.status)).toEqual(["pending"]);
    expect(result.complete).toBe(false);
  });

  it("empty target with empty typed is complete", () => {
    const result = compareText("", "");
    expect(result.clusters).toEqual([]);
    expect(result.complete).toBe(true);
  });
});
