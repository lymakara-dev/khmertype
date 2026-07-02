import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="font-display mb-6 text-3xl font-bold tracking-tight">Dashboard</h1>
      <DashboardView />
    </div>
  );
}
