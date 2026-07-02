import { describe, expect, it } from "vitest";
import { TypingSessionEngine } from "../src/session";

describe("TypingSessionEngine", () => {
  it("starts with a clean pending state", () => {
    const engine = new TypingSessionEngine("កា");
    expect(engine.state.startedAt).toBeNull();
    expect(engine.state.endedAt).toBeNull();
    expect(engine.state.complete).toBe(false);
    expect(engine.state.keystrokes).toBe(0);
    expect(engine.state.clusters.map((c) => c.status)).toEqual(["pending"]);
  });

  it("sets startedAt on first input", () => {
    const engine = new TypingSessionEngine("កា");
    engine.input("ក", 1_000);
    expect(engine.state.startedAt).toBe(1_000);
  });

  it("counts keystrokes per input snapshot change", () => {
    const engine = new TypingSessionEngine("កក");
    engine.input("ក", 0);
    engine.input("ក", 100); // unchanged snapshot (IME noise) — not a keystroke
    engine.input("កក", 200);
    expect(engine.state.keystrokes).toBe(2);
  });

  it("detects backspaces when the input shrinks", () => {
    const engine = new TypingSessionEngine("កក");
    engine.input("ក", 0);
    engine.input("កខ", 100);
    engine.input("ក", 200);
    expect(engine.state.backspaces).toBe(1);
  });

  it("commits an error when a cluster first becomes incorrect", () => {
    const engine = new TypingSessionEngine("កក");
    engine.input("ក", 0);
    engine.input("កខ", 100); // error committed
    engine.input("កខ", 150); // still wrong — not re-counted
    engine.input("ក", 200); // fixed
    engine.input("កខ", 300); // wrong again — counts again
    expect(engine.state.errorsCommitted).toBe(2);
  });

  it("does not count in-progress cluster composition as an error", () => {
    // Typing ស then composing ស្ត្រី over several IME events: the final
    // cluster position is "in progress" while it is the last typed cluster
    // and a prefix of the target cluster.
    const engine = new TypingSessionEngine("ស្ត្រី");
    engine.input("ស", 0);
    engine.input("ស្", 100);
    engine.input("ស្ត", 200);
    engine.input("ស្ត្រ", 300);
    engine.input("ស្ត្រី", 400);
    expect(engine.state.errorsCommitted).toBe(0);
    expect(engine.state.complete).toBe(true);
  });

  it("completes and freezes endedAt when target is fully typed", () => {
    const engine = new TypingSessionEngine("កា");
    engine.input("កា", 500);
    expect(engine.state.complete).toBe(true);
    expect(engine.state.endedAt).toBe(500);
    // Further input after completion is ignored
    engine.input("កាខ", 900);
    expect(engine.state.endedAt).toBe(500);
    expect(engine.state.complete).toBe(true);
  });
});
