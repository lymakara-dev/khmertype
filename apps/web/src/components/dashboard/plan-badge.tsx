"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { UserEntitlements } from "@/lib/types";

/**
 * Shows the user's current plan. There is no pricing page yet, so the
 * upgrade hint points at practice; it becomes /pricing in a later milestone.
 */
export function PlanBadge({ entitlements }: { entitlements: UserEntitlements | undefined }) {
  if (entitlements === undefined) return null;
  const premium = entitlements.plan.tier === "PREMIUM";
  return (
    <div className="flex items-center gap-2">
      <Badge variant={premium ? "default" : "secondary"}>{entitlements.plan.name}</Badge>
      {!premium && (
        <Link href="/practice" className="text-xs text-muted-foreground underline">
          Upgrade for AI coaching &amp; advanced analytics
        </Link>
      )}
    </div>
  );
}
