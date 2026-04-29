"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { usePexStore } from "@/store";
import { usePortfolio } from "@/hooks/usePortfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  /** Pre-select a stock by id */
  preselectedStockId?: string;
  onSuccess?: () => void;
}

export default function TradeForm({ preselectedStockId, onSuccess }: Props) {
  const stocks = usePexStore((s) => s.stocks);
  const portfolio = usePexStore((s) => s.portfolio);
  const user = usePexStore((s) => s.user);
  const { handleBuy, handleSell } = usePortfolio();

  const [stockId, setStockId] = useState(preselectedStockId ?? "");
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedStock = stocks.find((s) => s._id === stockId);
  const holding = portfolio.find((p) => p.stock === stockId);
  const qty = parseInt(quantity, 10) || 0;
  const totalCost = selectedStock ? selectedStock.price * qty : 0;
  const canAfford = user ? user.wallet >= totalCost : false;
  const canSell = side === "SELL" ? Boolean(holding && holding.shares >= qty) : true;
  const isActionAllowed = side === "BUY" ? canAfford : canSell;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!stockId) {
      setError("Please select a stock");
      return;
    }
    if (qty < 1) {
      setError("Quantity must be at least 1");
      return;
    }
    if (side === "SELL" && (!holding || holding.shares < qty)) {
      setError("Not enough shares to sell");
      return;
    }
    setLoading(true);
    try {
      if (side === "BUY") {
        await handleBuy(stockId, qty);
      } else {
        await handleSell(stockId, qty);
      }
      setQuantity("1");
      onSuccess?.();
    } catch {
      // toast shown by hook
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2 rounded-md border border-border p-1">
        <button
          type="button"
          className={`rounded px-3 py-2 text-sm font-medium ${
            side === "BUY" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
          onClick={() => setSide("BUY")}
        >
          Buy
        </button>
        <button
          type="button"
          className={`rounded px-3 py-2 text-sm font-medium ${
            side === "SELL" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
          onClick={() => setSide("SELL")}
        >
          Sell
        </button>
      </div>

      {/* Stock selector */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="stock-select">Stock</Label>
        <select
          id="stock-select"
          value={stockId}
          onChange={(e) => setStockId(e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring text-foreground"
        >
          <option value="">Select a ticker…</option>
          {(side === "BUY"
            ? stocks
            : stocks.filter((stock) => portfolio.some((item) => item.stock === stock._id))
          ).map((s) => (
            <option key={s._id} value={s._id}>
              {s.ticker} — ${s.price.toFixed(2)}
            </option>
          ))}
        </select>
      </div>

      {/* Quantity */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="1"
          className="font-mono"
        />
      </div>

      {/* Cost preview */}
      {selectedStock && qty > 0 && (
        <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Price per share</span>
            <span className="font-mono">${selectedStock.price.toFixed(2)}</span>
          </div>
          <div className="mt-1 flex justify-between font-medium">
            <span>{side === "BUY" ? "Total cost" : "Total value"}</span>
            <span
              className={`font-mono ${isActionAllowed ? "text-price-up" : "text-price-down"}`}
            >
              ${totalCost.toFixed(2)}
            </span>
          </div>
          {side === "BUY" && !canAfford && (
            <p className="mt-2 text-xs text-price-down">
              Insufficient balance. Wallet: ${user?.wallet.toFixed(2)}
            </p>
          )}
          {side === "SELL" && (
            <p className="mt-2 text-xs text-muted-foreground">
              Available shares: {holding?.shares ?? 0}
            </p>
          )}
          {side === "SELL" && !canSell && (
            <p className="mt-1 text-xs text-price-down">
              Not enough shares for this sell order.
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            {side === "BUY"
              ? "Your buy pushes market price up for all users."
              : "Your sell pushes market price down for all users."}
          </p>
        </div>
      )}

      {error && <p className="text-sm text-price-down">{error}</p>}

      <Button type="submit" disabled={loading || !isActionAllowed} className="w-full">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading ? "Processing…" : side === "BUY" ? "Buy Shares" : "Sell Shares"}
      </Button>
    </form>
  );
}
