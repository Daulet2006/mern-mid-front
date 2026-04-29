import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import type { AuthSlice } from "./slices/auth-slice";
import { createAuthSlice } from "./slices/auth-slice";
import type { PortfolioSlice } from "./slices/portfolio-slice";
import { createPortfolioSlice } from "./slices/portfolio-slice";
import type { StocksSlice } from "./slices/stocks-slice";
import { createStocksSlice } from "./slices/stocks-slice";
import type { TradesSlice } from "./slices/trades-slice";
import { createTradesSlice } from "./slices/trades-slice";

export type { PortfolioItem, PricePoint, Stock, TradeExecutedEvent, User } from "./types";

export type StoreState = AuthSlice & StocksSlice & PortfolioSlice & TradesSlice;

export const usePexStore = create<StoreState>()(
  persist(
    devtools((...args) => ({
      ...createAuthSlice(...args),
      ...createStocksSlice(...args),
      ...createPortfolioSlice(...args),
      ...createTradesSlice(...args),
    })),
    {
      name: "pex-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        authStatus: state.authStatus,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.setHasHydrated(true);
      },
    },
  ),
);

export function selectNetWorth(state: StoreState): number {
  if (!state.user) return 0;

  const portfolioValue = state.portfolio.reduce((acc, item) => {
    const stock = state.stocks.find((s) => s.ticker === item.ticker);
    return acc + item.shares * (stock?.price ?? 0);
  }, 0);

  return state.user.wallet + portfolioValue;
}
