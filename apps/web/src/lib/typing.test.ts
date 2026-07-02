import { TypingSessionEngine } from "@khmertype/khmer-engine";
import { describe, expect, it } from "vitest";
import { nextInput } from "./typing";

describe("nextInput", () => {
  it("returns the first character of an untouched target", () => {
    const engine = new TypingSessionEngine("កម្ពុជា");
    expect(nextInput(engine.state)).toEqual({ char: "ក", backspace: false });
  });

  it("returns the next code point inside a cluster being composed", () => {
    const engine = new TypingSessionEngine("ស្ត្រី");
    engine.input("ស្", 0);
    expect(nextInput(engine.state)).toEqual({ char: "ត", backspace: false });
  });

  it("asks for backspace when the cluster diverges", () => {
    const engine = new TypingSessionEngine("កម្ពុជា");
    engine.input("ខ", 0);
    expect(nextInput(engine.state)).toEqual({ char: null, backspace: true });
  });

  it("asks for backspace on overrun", () => {
    const engine = new TypingSessionEngine("ក");
    engine.input("កខ", 0);
    expect(nextInput(engine.state)).toEqual({ char: null, backspace: true });
  });

  it("moves to the following cluster after a correct one", () => {
    const engine = new TypingSessionEngine("កា ខ");
    engine.input("កា", 0);
    expect(nextInput(engine.state)).toEqual({ char: " ", backspace: false });
  });

  it("returns null when the session is complete", () => {
    const engine = new TypingSessionEngine("ក");
    engine.input("ក", 0);
    expect(nextInput(engine.state)).toEqual({ char: null, backspace: false });
  });
});
