"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { usePexStore } from "@/store";

export function usePortfolio() {
  const portfolio = usePexStore((s) => s.portfolio);
  const fetchPortfolio = usePexStore((s) => s.fetchPortfolio);
  const executeBuy = usePexStore((s) => s.executeBuy);
  const executeSell = usePexStore((s) => s.executeSell);

  const handleFetchPortfolio = useCallback(async () => {
    try {
      await fetchPortfolio();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to load portfolio";
      toast.error(msg);
    }
  }, [fetchPortfolio]);

  const handleBuy = useCallback(async (stockId: string, quantity: number) => {
    try {
      const result = await executeBuy(stockId, quantity);
      toast.success(
        `Bought ${result.quantity}x ${result.ticker} for $${result.totalCost.toFixed(2)}`
      );
      return result;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Trade failed";
      toast.error(msg);
      throw err;
    }
  }, [executeBuy]);

  const handleSell = useCallback(async (stockId: string, quantity: number) => {
    try {
      const result = await executeSell(stockId, quantity);
      toast.success(
        `Sold ${result.quantity}x ${result.ticker} for $${result.totalCost.toFixed(2)}`
      );
      return result;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Sell failed";
      toast.error(msg);
      throw err;
    }
  }, [executeSell]);

  return {
    portfolio,
    fetchPortfolio: handleFetchPortfolio,
    handleBuy,
    handleSell,
  };
}
