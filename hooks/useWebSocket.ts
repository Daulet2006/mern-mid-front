"use client";

import { useEffect } from "react";
import { getWsClient } from "@/lib/ws-client";
import { usePexStore } from "@/store";

export function useWebSocket() {
  const authStatus = usePexStore((s) => s.authStatus);
  const updateStockPrice = usePexStore((s) => s.updateStockPrice);
  const applyTradeExecuted = usePexStore((s) => s.applyTradeExecuted);

  useEffect(() => {
    const wsClient = getWsClient();
    wsClient.setHandlers({
      onTickerUpdate: ({ ticker, price, timestamp }) => {
        updateStockPrice(ticker, price, timestamp);
      },
      onTradeExecuted: (payload) => {
        applyTradeExecuted(payload);
      },
    });
  }, [updateStockPrice, applyTradeExecuted]);

  useEffect(() => {
    const wsClient = getWsClient();
    if (authStatus === "authenticated") {
      wsClient.connect();
    } else {
      wsClient.disconnect();
    }

    return () => {
      wsClient.disconnect();
    };
  }, [authStatus]);
}
