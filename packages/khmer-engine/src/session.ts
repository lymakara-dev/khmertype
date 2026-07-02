import { compareText } from "./compare.js";
import type { ClusterComparison, ComparisonResult } from "./compare.js";
import { normalizeText } from "./normalize.js";

export interface SessionState {
  target: string;
  typed: string;
  clusters: ClusterComparison[];
  startedAt: number | null;
  endedAt: number | null;
  complete: boolean;
  keystrokes: number;
  backspaces: number;
  errorsCommitted: number;
  /** Timestamps of every snapshot change, for pacing/consistency analysis. */
  inputTimestamps: number[];
}

/**
 * Typing session state machine fed with full input snapshots rather than key
 * events: Khmer IMEs compose a cluster over several keystrokes, so diffing
 * snapshots is the only reliable way to observe what the user actually typed.
 */
export class TypingSessionEngine {
  private readonly target: string;
  private typed = "";
  private startedAt: number | null = null;
  private endedAt: number | null = null;
  private keystrokes = 0;
  private backspaces = 0;
  private errorsCommitted = 0;
  private inputTimestamps: number[] = [];
  private comparison: ComparisonResult;
  /** Per-cluster-index flags of committed (non-in-progress) errors from the last snapshot. */
  private errorFlags: boolean[] = [];

  constructor(target: string) {
    this.target = normalizeText(target);
    this.comparison = compareText(this.target, "");
  }

  input(typed: string, timestampMs: number): SessionState {
    if (this.endedAt !== null) return this.state;
    const normalized = normalizeText(typed);
    if (normalized === this.typed) return this.state;

    if (this.startedAt === null) this.startedAt = timestampMs;
    this.keystrokes++;
    this.inputTimestamps.push(timestampMs);
    if (normalized.length < this.typed.length) this.backspaces++;

    const comparison = compareText(this.target, normalized);
    const lastTypedIndex = lastTypedClusterIndex(comparison.clusters);
    const nextErrorFlags: boolean[] = [];
    comparison.clusters.forEach((cluster, index) => {
      const isError =
        (cluster.status === "incorrect" || cluster.status === "extra") &&
        !isInProgress(cluster, index, lastTypedIndex);
      nextErrorFlags[index] = isError;
      if (isError && this.errorFlags[index] !== true) this.errorsCommitted++;
    });
    this.errorFlags = nextErrorFlags;
    this.typed = normalized;
    this.comparison = comparison;
    if (comparison.complete) this.endedAt = timestampMs;
    return this.state;
  }

  get state(): SessionState {
    return {
      target: this.target,
      typed: this.typed,
      clusters: this.comparison.clusters,
      startedAt: this.startedAt,
      endedAt: this.endedAt,
      complete: this.comparison.complete,
      keystrokes: this.keystrokes,
      backspaces: this.backspaces,
      errorsCommitted: this.errorsCommitted,
      inputTimestamps: [...this.inputTimestamps],
    };
  }
}

/**
 * The final typed cluster is "in progress" while it is still a prefix of its
 * target cluster (mid-IME-composition); it must not be counted as an error.
 */
function isInProgress(cluster: ClusterComparison, index: number, lastTypedIndex: number): boolean {
  return (
    index === lastTypedIndex &&
    cluster.target !== null &&
    cluster.typed !== null &&
    cluster.target.startsWith(cluster.typed)
  );
}

function lastTypedClusterIndex(clusters: ClusterComparison[]): number {
  for (let i = clusters.length - 1; i >= 0; i--) {
    if (clusters[i]?.typed !== null) return i;
  }
  return -1;
}
