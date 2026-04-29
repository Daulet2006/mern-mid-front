"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import StockCard from "@/components/StockCard";
import UpdatePriceModal from "@/components/UpdatePriceModal";
import { StockCardSkeleton } from "@/components/Skeletons";
import { usePexStore } from "@/store";
import type { Stock } from "@/store";
import { useStocks } from "@/hooks/useStocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function CreateTickerForm({ onCreated }: { onCreated: () => void }) {
  const { handleCreateStock } = useStocks();
  const [ticker, setTicker] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await handleCreateStock(ticker.toUpperCase(), parseFloat(price));
      setTicker("");
      setPrice("");
      setOpen(false);
      onCreated();
    } catch {
      // toast shown by hook
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5"
      >
        <Plus className="h-3.5 w-3.5" />
        Create Ticker
      </Button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ticker-input">Ticker</Label>
        <Input
          id="ticker-input"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          placeholder="ABC"
          maxLength={12}
          className="w-28 font-mono uppercase"
          autoFocus
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="price-input">Initial Price ($)</Label>
        <Input
          id="price-input"
          type="number"
          min={0.01}
          step={0.01}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="100.00"
          className="w-32 font-mono"
          required
        />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Creating…" : "Create"}
        </Button>
      </div>
    </form>
  );
}

export default function StocksPage() {
  const stocks = usePexStore((s) => s.stocks);
  const user = usePexStore((s) => s.user);
  const [updateTarget, setUpdateTarget] = useState<Stock | null>(null);

  const isLoading = !user;

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Stocks</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              All available tickers. You can create one ticker per account.
            </p>
          </div>
          <CreateTickerForm onCreated={() => {}} />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <StockCardSkeleton key={i} />
            ))}
          </div>
        ) : stocks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No tickers yet. Create one above.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stocks.map((stock) => {
              const isOwner = user ? stock.owner === user.id : false;
              return (
                <StockCard
                  key={stock._id}
                  stock={stock}
                  isOwner={isOwner}
                  onUpdatePrice={isOwner ? setUpdateTarget : undefined}
                />
              );
            })}
          </div>
        )}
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
