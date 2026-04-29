"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { useStocks } from "@/hooks/useStocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Stock } from "@/store";

interface Props {
  stock: Stock;
  onClose: () => void;
}

export default function UpdatePriceModal({ stock, onClose }: Props) {
  const { handleUpdatePrice } = useStocks();
  const [price, setPrice] = useState(String(stock.price));
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newPrice = parseFloat(price);
    if (!newPrice || newPrice <= 0) return;
    setLoading(true);
    try {
      await handleUpdatePrice(stock._id, newPrice);
      onClose();
    } catch {
      // toast shown by hook
    } finally {
      setLoading(false);
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Panel */}
      <div
        className="relative w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="mb-1 text-base font-semibold">Update Price</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          Set a new price for{" "}
          <span className="font-mono font-semibold text-foreground">
            {stock.ticker}
          </span>
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-price">New Price ($)</Label>
            <Input
              id="new-price"
              type="number"
              min={0.01}
              step={0.01}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="font-mono"
              autoFocus
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Saving…" : "Update"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
