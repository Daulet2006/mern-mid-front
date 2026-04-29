"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Wallet, TrendingUp, BarChart2, Plus } from "lucide-react";
import AppShell from "@/components/AppShell";
import StockCard from "@/components/StockCard";
import PortfolioList from "@/components/PortfolioList";
import { StockCardSkeleton, StatCardSkeleton, PortfolioSkeleton } from "@/components/Skeletons";
import UpdatePriceModal from "@/components/UpdatePriceModal";
import MarketChart from "@/components/MarketChart";
import { usePexStore, selectNetWorth } from "@/store";
import type { Stock } from "@/store";

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="font-mono text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const user = usePexStore((s) => s.user);
  const stocks = usePexStore((s) => s.stocks);
  const portfolio = usePexStore((s) => s.portfolio);
  const netWorth = usePexStore(selectNetWorth);

  const [updateTarget, setUpdateTarget] = useState<Stock | null>(null);
  const [chartTicker, setChartTicker] = useState<string | null>(null);

  const isLoading = !user;

  useEffect(() => {
    if (!chartTicker && stocks.length > 0) {
      setChartTicker(stocks[0].ticker);
    }
  }, [chartTicker, stocks]);

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user ? `Welcome back, ${user.name}` : "Loading…"}
          </p>
        </div>

        {/* Stats row */}
        <section aria-label="Account summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {isLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                label="Wallet"
                value={`$${user!.wallet.toFixed(2)}`}
                icon={Wallet}
              />
              <StatCard
                label="Net Worth"
                value={`$${netWorth.toFixed(2)}`}
                icon={TrendingUp}
              />
              <StatCard
                label="Positions"
                value={String(portfolio.length)}
                icon={BarChart2}
              />
            </>
          )}
        </section>

        {/* Portfolio */}
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Portfolio</h2>
          {isLoading ? (
            <PortfolioSkeleton />
          ) : (
            <PortfolioList portfolio={portfolio} />
          )}
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Live Chart</h2>
            {stocks.length > 0 && (
              <select
                value={chartTicker ?? ""}
                onChange={(e) => setChartTicker(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {stocks.map((stock) => (
                  <option key={stock._id} value={stock.ticker}>
                    {stock.ticker}
                  </option>
                ))}
              </select>
            )}
          </div>
          <MarketChart ticker={chartTicker} />
        </section>

        {/* All stocks */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Market</h2>
            <button
              onClick={() => router.push("/trade")}
              className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Buy
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <StockCardSkeleton key={i} />
              ))}
            </div>
          ) : stocks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No stocks listed yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stocks.map((stock) => {
                const isOwner = user ? stock.owner === user.id : false;
                return (
                  <StockCard
                    key={stock._id}
                    stock={stock}
                    onSelect={() => setChartTicker(stock.ticker)}
                    onBuy={() => router.push(`/trade?stockId=${stock._id}`)}
                    isOwner={isOwner}
                    onUpdatePrice={isOwner ? setUpdateTarget : undefined}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      {updateTarget && (
        <UpdatePriceModal
          stock={updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      )}
    </AppShell>
  );
}
