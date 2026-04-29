"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { usePexStore } from "@/store";

export function useStocks() {
  const stocks = usePexStore((s) => s.stocks);
  const fetchStocks = usePexStore((s) => s.fetchStocks);
  const createStock = usePexStore((s) => s.createStock);
  const updatePrice = usePexStore((s) => s.updatePrice);

  const handleFetchStocks = useCallback(async () => {
    try {
      await fetchStocks();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to load stocks";
      toast.error(msg);
    }
  }, [fetchStocks]);

  const handleCreateStock = useCallback(async (ticker: string, price: number) => {
    try {
      const stock = await createStock(ticker, price);
      toast.success(`Ticker ${stock.ticker} created`);
      return stock;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to create ticker";
      toast.error(msg);
      throw err;
    }
  }, [createStock]);

  const handleUpdatePrice = useCallback(async (stockId: string, price: number) => {
    try {
      const updated = await updatePrice(stockId, price);
      toast.success(`Price updated to $${price.toFixed(2)}`);
      return updated;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to update price";
      toast.error(msg);
      throw err;
    }
  }, [updatePrice]);

  return {
    stocks,
    fetchStocks: handleFetchStocks,
    handleCreateStock,
    handleUpdatePrice,
  };
}