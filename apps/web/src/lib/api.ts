import type { AuthResult } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const REFRESH_TOKEN_KEY = "khmertype.refreshToken";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface TokenState {
  accessToken: string | null;
  onSessionRefreshed: ((auth: AuthResult) => void) | null;
  onSessionLost: (() => void) | null;
}

/**
 * Access token lives in memory only; the refresh token is persisted in
 * localStorage. This is a deliberate milestone-1 SPA tradeoff (documented in
 * docs/architecture.md) — a future BFF/cookie setup replaces it.
 */
const tokenState: TokenState = {
  accessToken: null,
  onSessionRefreshed: null,
  onSessionLost: null,
};

export function setAccessToken(token: string | null): void {
  tokenState.accessToken = token;
}

export function setSessionCallbacks(callbacks: {
  onSessionRefreshed: (auth: AuthResult) => void;
  onSessionLost: () => void;
}): void {
  tokenState.onSessionRefreshed = callbacks.onSessionRefreshed;
  tokenState.onSessionLost = callbacks.onSessionLost;
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function storeRefreshToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token === null) window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  else window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

async function parseError(response: Response): Promise<ApiError> {
  let message = response.statusText;
  let details: unknown;
  try {
    details = await response.json();
    const body = details as { message?: string | string[] };
    if (Array.isArray(body.message)) message = body.message.join(", ");
    else if (typeof body.message === "string") message = body.message;
  } catch {
    // non-JSON error body — keep statusText
  }
  return new ApiError(response.status, message, details);
}

async function rawFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (tokenState.accessToken !== null && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${tokenState.accessToken}`);
  }
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function tryRefreshSession(): Promise<boolean> {
  const refreshToken = getStoredRefreshToken();
  if (refreshToken === null) return false;
  try {
    const auth = await rawFetch<AuthResult>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
    tokenState.accessToken = auth.accessToken;
    storeRefreshToken(auth.refreshToken);
    tokenState.onSessionRefreshed?.(auth);
    return true;
  } catch {
    storeRefreshToken(null);
    tokenState.accessToken = null;
    tokenState.onSessionLost?.();
    return false;
  }
}

/** Fetch from the API, transparently refreshing an expired access token once. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await rawFetch<T>(path, init);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && (await tryRefreshSession())) {
      return rawFetch<T>(path, init);
    }
    throw error;
  }
}
