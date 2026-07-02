"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Medallion } from "@/components/kbach";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEntitlements, useMySessions } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { PlanBadge } from "./plan-badge";

export function DashboardView() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const sessions = useMySessions(10);
  const entitlements = useEntitlements();

  useEffect(() => {
    if (status === "guest") router.replace("/login");
  }, [status, router]);

  if (user === null) {
    return <p className="py-24 text-center text-muted-foreground">Loading…</p>;
  }

  const records = sessions.data?.data ?? [];
  const best = records.reduce((max, s) => Math.max(max, s.netWpm), 0);
  const avgAccuracy =
    records.length > 0 ? records.reduce((sum, s) => sum + s.accuracy, 0) / records.length : null;

  return (
    <div className="flex flex-col gap-6">
      <PlanBadge entitlements={entitlements.data} />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="XP" value={user.xp} accent="text-terracotta" />
        <StatCard label="Level" value={user.level} />
        <StatCard label="Best WPM" value={Math.round(best)} />
        <StatCard
          label="Avg accuracy"
          value={avgAccuracy === null ? "—" : `${Math.round(avgAccuracy * 100)}%`}
          accent={avgAccuracy === null ? undefined : "text-jade"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-sm text-muted-foreground">
                No sessions yet — complete an exercise to see your progress here.
              </p>
              <Button asChild size="sm">
                <Link href="/practice">Start practicing</Link>
              </Button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 font-medium">When</th>
                  <th className="py-2 font-medium">Mode</th>
                  <th className="py-2 text-right font-medium">Net WPM</th>
                  <th className="py-2 text-right font-medium">Accuracy</th>
                  <th className="py-2 text-right font-medium">Errors</th>
                </tr>
              </thead>
              <tbody>
                {records.map((session) => (
                  <tr key={session.id} className="border-b last:border-0">
                    <td className="py-2">{new Date(session.createdAt).toLocaleString()}</td>
                    <td className="py-2">{session.mode}</td>
                    <td className="py-2 text-right">{Math.round(session.netWpm)}</td>
                    <td className="py-2 text-right">{Math.round(session.accuracy * 100)}%</td>
                    <td className="py-2 text-right">{session.errorsCommitted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          <Medallion size={18} className="text-ochre/70" />
        </div>
        <p className={cn("font-display text-3xl font-bold", accent)}>{value}</p>
      </CardContent>
    </Card>
  );
}
