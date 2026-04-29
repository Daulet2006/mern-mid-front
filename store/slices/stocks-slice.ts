import type { StateCreator } from "zustand";
import {
  createStock as createStockRequest,
  getStocks as getStocksRequest,
  updatePrice as updatePriceRequest,
} from "@/lib/api";
import type { PricePoint, Stock } from "../types";
import type { StoreState } from "../index";

const MAX_HISTORY_POINTS = 120;

const appendPoint = (current: PricePoint[], point: PricePoint): PricePoint[] => {
  const next = [...current, point];
  if (next.length <= MAX_HISTORY_POINTS) return next;
  return next.slice(next.length - MAX_HISTORY_POINTS);
};

export interface StocksSlice {
  stocks: Stock[];
  priceHistoryByTicker: Record<string, PricePoint[]>;
  setStocks: (stocks: Stock[]) => void;
  upsertStock: (stock: Stock) => void;
  updateStockPrice: (ticker: string, price: number, timestamp?: number) => void;
  fetchStocks: () => Promise<void>;
  createStock: (ticker: string, price: number) => Promise<Stock>;
  updatePrice: (stockId: string, price: number) => Promise<Stock>;
}

export const createStocksSlice: StateCreator<StoreState, [], [], StocksSlice> = (set, get) => ({
  stocks: [],
  priceHistoryByTicker: {},

  setStocks(stocks: Stock[]) {
    const now = Date.now();
    const history = { ...get().priceHistoryByTicker };
    for (const stock of stocks) {
      const current = history[stock.ticker] ?? [];
      const lastPoint = current[current.length - 1];
      if (lastPoint?.price === stock.price) continue;
      history[stock.ticker] = appendPoint(current, { time: now, price: stock.price });
    }
    set({ stocks, priceHistoryByTicker: history });
  },

  upsertStock(stock: Stock) {
    set((state) => {
      const existing = state.stocks.find((s) => s._id === stock._id);
      const stocks = existing
        ? state.stocks.map((s) => (s._id === stock._id ? stock : s))
        : [...state.stocks, stock];
      const tickerHistory = state.priceHistoryByTicker[stock.ticker] ?? [];
      return {
        stocks,
        priceHistoryByTicker: {
          ...state.priceHistoryByTicker,
          [stock.ticker]: appendPoint(tickerHistory, { time: Date.now(), price: stock.price }),
        },
      };
    });
  },

  updateStockPrice(ticker: string, price: number, timestamp?: number) {
    set((state) => {
      const target = state.stocks.find((s) => s.ticker === ticker);
      if (!target) return state;
      if (target.price === price) return state;
      const tickTime = timestamp ?? Date.now();

      const stocks = state.stocks.map((s) => (s.ticker === ticker ? { ...s, price } : s));
      const tickerHistory = state.priceHistoryByTicker[ticker] ?? [];
      const lastPoint = tickerHistory[tickerHistory.length - 1];
      if (lastPoint?.price === price && lastPoint.time === tickTime) {
        return { stocks };
      }
      return {
        stocks,
        priceHistoryByTicker: {
          ...state.priceHistoryByTicker,
          [ticker]: appendPoint(tickerHistory, { time: tickTime, price }),
        },
      };
    });
  },

  async fetchStocks() {
    const stocks = await getStocksRequest();
    get().setStocks(stocks);
  },

  async createStock(ticker: string, price: number) {
    const stock = await createStockRequest(ticker, price);
    get().upsertStock(stock);
    return stock;
  },

  async updatePrice(stockId: string, price: number) {
    const stock = await updatePriceRequest(stockId, price);
    get().upsertStock(stock);
    return stock;
  },
});
