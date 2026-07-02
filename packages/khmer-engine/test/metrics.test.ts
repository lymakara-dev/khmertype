import { describe, expect, it } from "vitest";
import { TypingSessionEngine } from "../src/session";
import { computeMetrics } from "../src/metrics";

describe("computeMetrics", () => {
  it("computes deterministic metrics for a scripted session", () => {
    const engine = new TypingSessionEngine("កក");
    engine.input("ក", 0);
    engine.input("កខ", 1_000); // error
    engine.input("ក", 2_000); // backspace
    engine.input("កក", 3_000); // complete

    const metrics = computeMetrics(engine.state);
    expect(metrics.durationMs).toBe(3_000);
    // 2 correct clusters / 5 per "word", over 0.05 min → 8 WPM
    expect(metrics.netWpm).toBeCloseTo(8);
    expect(metrics.grossWpm).toBeCloseTo(8); // 2 typed clusters
    expect(metrics.cpm).toBeCloseTo(40); // 2 clusters per 0.05 min
    expect(metrics.accuracy).toBeCloseTo(0.75); // 1 error / 4 keystrokes
    expect(metrics.consistency).toBe(100); // perfectly even 1s intervals
  });

  it("returns zeros for an empty session", () => {
    const engine = new TypingSessionEngine("កា");
    const metrics = computeMetrics(engine.state);
    expect(metrics).toEqual({
      grossWpm: 0,
      netWpm: 0,
      cpm: 0,
      accuracy: 1,
      consistency: 100,
      durationMs: 0,
    });
  });

  it("penalizes uneven pacing in consistency", () => {
    const engine = new TypingSessionEngine("កកកក");
    engine.input("ក", 0);
    engine.input("កក", 100);
    engine.input("កកក", 200);
    engine.input("កកកក", 3_000); // long hesitation
    const metrics = computeMetrics(engine.state);
    expect(metrics.consistency).toBeLessThan(50);
    expect(metrics.consistency).toBeGreaterThanOrEqual(0);
  });

  it("clamps accuracy to [0, 1]", () => {
    const engine = new TypingSessionEngine("ក");
    engine.input("ខ", 0);
    engine.input("គ", 100);
    engine.input("ឃ", 200);
    const metrics = computeMetrics(engine.state);
    expect(metrics.accuracy).toBeGreaterThanOrEqual(0);
    expect(metrics.accuracy).toBeLessThanOrEqual(1);
  });

  it("uses the last input timestamp for unfinished sessions", () => {
    const engine = new TypingSessionEngine("កក");
    engine.input("ក", 1_000);
    engine.input("កក", 2_500);
    expect(computeMetrics(engine.state).durationMs).toBe(1_500);
  });
});
