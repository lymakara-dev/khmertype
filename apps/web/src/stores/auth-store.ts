import { create } from "zustand";
import {
  apiFetch,
  getStoredRefreshToken,
  setAccessToken,
  setSessionCallbacks,
  storeRefreshToken,
} from "@/lib/api";
import type { AuthResult, SafeUser } from "@/lib/types";

export type AuthStatus = "idle" | "loading" | "authenticated" | "guest";

interface AuthState {
  user: SafeUser | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Restore the session from a stored refresh token on app load. */
  hydrate: () => Promise<void>;
  setUser: (user: SafeUser) => void;
}

function applySession(auth: AuthResult): void {
  setAccessToken(auth.accessToken);
  storeRefreshToken(auth.refreshToken);
}

export const useAuthStore = create<AuthState>((set, get) => {
  setSessionCallbacks({
    onSessionRefreshed: (auth) => set({ user: auth.user, status: "authenticated" }),
    onSessionLost: () => set({ user: null, status: "guest" }),
  });

  return {
    user: null,
    status: "idle",

    login: async (email, password) => {
      const auth = await apiFetch<AuthResult>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      applySession(auth);
      set({ user: auth.user, status: "authenticated" });
    },

    register: async (email, password, displayName) => {
      const auth = await apiFetch<AuthResult>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, displayName }),
      });
      applySession(auth);
      set({ user: auth.user, status: "authenticated" });
    },

    logout: async () => {
      const refreshToken = getStoredRefreshToken();
      if (refreshToken !== null) {
        try {
          await apiFetch("/auth/logout", {
            method: "POST",
            body: JSON.stringify({ refreshToken }),
          });
        } catch {
          // Revoking server-side is best-effort; always clear locally.
        }
      }
      setAccessToken(null);
      storeRefreshToken(null);
      set({ user: null, status: "guest" });
    },

    hydrate: async () => {
      if (get().status !== "idle") return;
      if (getStoredRefreshToken() === null) {
        set({ status: "guest" });
        return;
      }
      set({ status: "loading" });
      const refreshToken = getStoredRefreshToken();
      try {
        const auth = await apiFetch<AuthResult>("/auth/refresh", {
          method: "POST",
          body: JSON.stringify({ refreshToken }),
        });
        applySession(auth);
        set({ user: auth.user, status: "authenticated" });
      } catch {
        setAccessToken(null);
        storeRefreshToken(null);
        set({ user: null, status: "guest" });
      }
    },

    setUser: (user) => set({ user }),
  };
});
