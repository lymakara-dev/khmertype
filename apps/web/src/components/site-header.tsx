"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Medallion } from "@/components/kbach";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

export function SiteHeader() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Medallion size={22} className="text-terracotta" />
          <span className="font-display">
            KhmerType <span className="text-muted-foreground">AI</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/lessons" className="transition-colors hover:text-foreground">
            Lessons
          </Link>
          <Link href="/practice" className="transition-colors hover:text-foreground">
            Practice
          </Link>
          {user !== null && (
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Dashboard
            </Link>
          )}
        </nav>
        {/* Theme toggle returns when the dark kbach palette ships. */}
        <div className="ml-auto flex items-center gap-2">
          {user !== null ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.displayName} · {user.xp} XP
              </span>
              <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
                Log out
              </Button>
            </>
          ) : (
            status !== "loading" && (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Log in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Sign up</Link>
                </Button>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
