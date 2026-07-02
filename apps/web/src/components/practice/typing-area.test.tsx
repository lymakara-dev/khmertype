import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TypingArea } from "./typing-area";

const clusterStatuses = (): string[] => {
  const target = screen.getByTestId("target-text");
  return [...target.querySelectorAll("span[data-status]")].map(
    (span) => span.getAttribute("data-status") as string,
  );
};

describe("TypingArea", () => {
  it("renders all clusters as pending initially", () => {
    render(<TypingArea target="កម្ពុជា" />);
    expect(clusterStatuses()).toEqual(["pending", "pending", "pending"]);
  });

  it("marks clusters correct as they are typed", async () => {
    render(<TypingArea target="កា ខ" />);
    await userEvent.type(screen.getByLabelText("Type the text above"), "កា");
    expect(clusterStatuses()).toEqual(["correct", "pending", "pending"]);
  });

  it("marks wrong clusters incorrect", async () => {
    render(<TypingArea target="ក" />);
    await userEvent.type(screen.getByLabelText("Type the text above"), "ខ");
    expect(clusterStatuses()).toEqual(["incorrect"]);
  });

  it("fires onComplete with metrics when finished", async () => {
    const onComplete = vi.fn();
    render(<TypingArea target="កា" onComplete={onComplete} />);
    await userEvent.type(screen.getByLabelText("Type the text above"), "កា");
    expect(onComplete).toHaveBeenCalledTimes(1);
    const result = onComplete.mock.calls[0]?.[0] as {
      state: { complete: boolean };
      metrics: { accuracy: number };
    };
    expect(result.state.complete).toBe(true);
    expect(result.metrics.accuracy).toBeGreaterThan(0);
  });

  it("resets when the target changes", async () => {
    const { rerender } = render(<TypingArea target="ក" />);
    await userEvent.type(screen.getByLabelText("Type the text above"), "ក");
    rerender(<TypingArea target="ខម" />);
    expect(clusterStatuses()).toEqual(["pending", "pending"]);
    expect(screen.getByLabelText("Type the text above")).toHaveValue("");
  });
});
