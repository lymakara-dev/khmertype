import type { SessionState } from "@khmertype/khmer-engine";

export interface NextInput {
  /** Next code point the user must produce, or null. */
  char: string | null;
  /** True when the correction path is deleting, not typing. */
  backspace: boolean;
}

/**
 * Derive the next expected input from the session state: the first
 * not-yet-correct cluster drives either the next code point to type or a
 * backspace when the typed cluster has diverged from its target.
 */
export function nextInput(state: SessionState): NextInput {
  const index = state.clusters.findIndex((cluster) => cluster.status !== "correct");
  if (index === -1) return { char: null, backspace: false };
  const cluster = state.clusters[index];
  if (cluster === undefined) return { char: null, backspace: false };
  if (cluster.target === null) return { char: null, backspace: true };
  const typed = cluster.typed ?? "";
  if (!cluster.target.startsWith(typed)) return { char: null, backspace: true };
  const remaining = [...cluster.target.slice(typed.length)];
  return { char: remaining[0] ?? null, backspace: false };
}
