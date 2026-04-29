"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import TradeForm from "@/components/TradeForm";
import PortfolioList from "@/components/PortfolioList";
import { usePexStore } from "@/store";
import { PortfolioSkeleton } from "@/components/Skeletons";

function TradeContent() {
  const params = useSearchParams();
  const preselectedStockId = params.get("stockId") ?? undefined;
  const portfolio = usePexStore((s) => s.portfolio);
  const user = usePexStore((s) => s.user);

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Trade</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Buy shares instantly at the current market price.
        </p>
      </div>

      {user && (
        <div className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm w-fit">
          <span className="text-muted-foreground">Available balance</span>
          <span className="font-mono font-semibold">${user.wallet.toFixed(2)}</span>
        </div>
      )}

      {/* Buy form */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Place Order
        </h2>
        <TradeForm preselectedStockId={preselectedStockId} />
      </div>

      {/* Portfolio */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Your Holdings</h2>
        <Suspense fallback={<PortfolioSkeleton />}>
          <PortfolioList portfolio={portfolio} />
        </Suspense>
      </div>
    </div>
  );
}

export default function TradePage() {
  return (
    <AppShell>
      <Suspense fallback={<div />}>
        <TradeContent />
      </Suspense>
    </AppShell>
  );
}
