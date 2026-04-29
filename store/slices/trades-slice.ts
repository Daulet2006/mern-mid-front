import type { StateCreator } from "zustand";
import { buyStock, sellStock } from "@/lib/api";
import type { TradeExecutedEvent } from "../types";
import type { StoreState } from "../index";

const MAX_RECENT_TRADES = 50;

export interface TradesSlice {
  recentTrades: TradeExecutedEvent[];
  executeBuy: (stockId: string, quantity: number) => Promise<TradeExecutedEvent>;
  executeSell: (stockId: string, quantity: number) => Promise<TradeExecutedEvent>;
  applyTradeExecuted: (trade: TradeExecutedEvent) => void;
}

export const createTradesSlice: StateCreator<StoreState, [], [], TradesSlice> = (set, get) => ({
  recentTrades: [],

  async executeBuy(stockId: string, quantity: number) {
    const trade = await buyStock(stockId, quantity);
    get().applyTradeExecuted(trade);
    return trade;
  },

  async executeSell(stockId: string, quantity: number) {
    const trade = await sellStock(stockId, quantity);
    get().applyTradeExecuted(trade);
    return trade;
  },

  applyTradeExecuted(trade: TradeExecutedEvent) {
    set((state) => {
      const duplicate = state.recentTrades.some((item) => item.tradeId === trade.tradeId);
      if (duplicate) return state;

      const isCurrentUser = state.user?.id === trade.userId;
      const existing = state.portfolio.find((p) => p.stock === trade.stockId);

      const portfolio = !isCurrentUser
        ? state.portfolio
        : trade.side === "BUY"
          ? existing
            ? state.portfolio.map((item) =>
                item.stock === trade.stockId
                  ? { ...item, shares: item.shares + trade.quantity, ticker: trade.ticker }
                  : item,
              )
            : [
                ...state.portfolio,
                {
                  _id: `ws-${trade.stockId}-${Date.now()}`,
                  stock: trade.stockId,
                  ticker: trade.ticker,
                  shares: trade.quantity,
                },
              ]
          : state.portfolio
              .map((item) =>
                item.stock === trade.stockId ? { ...item, shares: item.shares - trade.quantity } : item,
              )
              .filter((item) => item.shares > 0);

      const user = isCurrentUser && state.user ? { ...state.user, wallet: trade.wallet } : state.user;
      const recentTrades = [trade, ...state.recentTrades].slice(0, MAX_RECENT_TRADES);

      return {
        user,
        portfolio,
        recentTrades,
      };
    });
  },
});
