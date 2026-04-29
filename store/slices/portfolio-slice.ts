import type { StateCreator } from "zustand";
import { getPortfolio } from "@/lib/api";
import type { PortfolioItem } from "../types";
import type { StoreState } from "../index";

export interface PortfolioSlice {
  portfolio: PortfolioItem[];
  setPortfolio: (portfolio: PortfolioItem[]) => void;
  upsertPortfolioItem: (item: PortfolioItem) => void;
  fetchPortfolio: () => Promise<void>;
}

export const createPortfolioSlice: StateCreator<StoreState, [], [], PortfolioSlice> = (set) => ({
  portfolio: [],

  setPortfolio(portfolio: PortfolioItem[]) {
    set({ portfolio });
  },

  upsertPortfolioItem(item: PortfolioItem) {
    set((state) => {
      const existing = state.portfolio.find((p) => p.stock === item.stock);
      if (!existing) {
        return { portfolio: [...state.portfolio, item] };
      }

      return {
        portfolio: state.portfolio.map((p) => (p.stock === item.stock ? item : p)),
      };
    });
  },

  async fetchPortfolio() {
    const portfolio = await getPortfolio();
    set({ portfolio });
  },
});
