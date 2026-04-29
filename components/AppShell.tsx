"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useStocks } from "@/hooks/useStocks";
import { usePortfolio } from "@/hooks/usePortfolio";

interface Props {
  children: React.ReactNode;
}

/**
 * AppShell wraps all authenticated pages.
 * - Restores auth session from HTTP-only cookie
 * - Guards auth (redirects to /login when unauthenticated)
 * - Bootstraps global data (user, stocks, portfolio)
 * - Connects WebSocket for real-time price updates
 */
export default function AppShell({ children }: Props) {
  const router = useRouter();
  const { authStatus, isAuthenticated, restoreSession, hasHydrated, hasRestoredSession } = useAuth();
  const { fetchStocks } = useStocks();
  const { fetchPortfolio } = usePortfolio();

  // WebSocket lifecycle is centralized and driven by auth status
  useWebSocket();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!hasRestoredSession) {
      void restoreSession();
    }
  }, [hasHydrated, hasRestoredSession, restoreSession]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void Promise.all([fetchStocks(), fetchPortfolio()]);
  }, [isAuthenticated, fetchStocks, fetchPortfolio]);

  if (!hasHydrated || authStatus === "loading" || !hasRestoredSession) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Restoring session...
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
