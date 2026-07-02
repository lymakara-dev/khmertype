import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { UserEntitlements } from "@/lib/types";
import { PlanBadge } from "./plan-badge";

const free: UserEntitlements = { plan: { code: "free", name: "Free", tier: "FREE" }, features: [] };
const premium: UserEntitlements = {
  plan: { code: "premium-monthly", name: "Premium Monthly", tier: "PREMIUM" },
  features: ["advanced-analytics"],
};

describe("PlanBadge", () => {
  it("renders nothing while entitlements are loading", () => {
    const { container } = render(<PlanBadge entitlements={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the free plan with an upgrade hint", () => {
    render(<PlanBadge entitlements={free} />);
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /upgrade/i })).toHaveAttribute("href", "/practice");
  });

  it("shows the premium plan name without an upgrade hint", () => {
    render(<PlanBadge entitlements={premium} />);
    expect(screen.getByText("Premium Monthly")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /upgrade/i })).not.toBeInTheDocument();
  });
});
