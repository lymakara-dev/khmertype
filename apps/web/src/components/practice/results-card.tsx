"use client";

import { motion } from "framer-motion";
import { RotateCcw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TypingResult } from "./typing-area";

interface ResultsCardProps {
  result: TypingResult;
  xpAwarded: number | null;
  onRetry: () => void;
  onNext: (() => void) | null;
}

export function ResultsCard({ result, xpAwarded, onRetry, onNext }: ResultsCardProps) {
  const { metrics, state } = result;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-baseline justify-between">
            <span>Exercise complete</span>
            {xpAwarded !== null && (
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                +{xpAwarded} XP
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Net WPM" value={Math.round(metrics.netWpm)} />
            <Stat label="Accuracy" value={`${Math.round(metrics.accuracy * 100)}%`} />
            <Stat label="Consistency" value={`${Math.round(metrics.consistency)}%`} />
            <Stat label="Errors" value={state.errorsCommitted} />
          </dl>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onRetry}>
              <RotateCcw aria-hidden /> Try again
            </Button>
            {onNext !== null && (
              <Button onClick={onNext}>
                Next exercise <ArrowRight aria-hidden />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
    </div>
  );
}
