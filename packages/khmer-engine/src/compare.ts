import { normalizeText } from "./normalize.js";
import { segmentGraphemes } from "./segment.js";

export type ClusterStatus = "correct" | "incorrect" | "pending" | "extra";

export interface ClusterComparison {
  /** Target cluster at this position, or null for typed overrun. */
  target: string | null;
  /** Typed cluster at this position, or null if not yet typed. */
  typed: string | null;
  status: ClusterStatus;
}

export interface ComparisonResult {
  clusters: ClusterComparison[];
  correct: number;
  incorrect: number;
  extra: number;
  remaining: number;
  complete: boolean;
}

/**
 * Compare typed text against a target, grapheme cluster by grapheme cluster.
 * Both sides are NFC-normalized first, so canonically-equivalent input counts
 * as correct.
 */
export function compareText(target: string, typed: string): ComparisonResult {
  const targetClusters = segmentGraphemes(normalizeText(target));
  const typedClusters = segmentGraphemes(normalizeText(typed));

  const clusters: ClusterComparison[] = [];
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let remaining = 0;

  const length = Math.max(targetClusters.length, typedClusters.length);
  for (let i = 0; i < length; i++) {
    const targetCluster = i < targetClusters.length ? (targetClusters[i] as string) : null;
    const typedCluster = i < typedClusters.length ? (typedClusters[i] as string) : null;

    let status: ClusterStatus;
    if (targetCluster === null) {
      status = "extra";
      extra++;
    } else if (typedCluster === null) {
      status = "pending";
      remaining++;
    } else if (typedCluster === targetCluster) {
      status = "correct";
      correct++;
    } else {
      status = "incorrect";
      incorrect++;
    }
    clusters.push({ target: targetCluster, typed: typedCluster, status });
  }

  return {
    clusters,
    correct,
    incorrect,
    extra,
    remaining,
    complete: correct === targetClusters.length && typedClusters.length === targetClusters.length,
  };
}
