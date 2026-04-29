export interface Stock {
  _id: string;
  ticker: string;
  price: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  _id: string;
  ticker: string;
  shares: number;
  stock: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  wallet: number;
}

export interface PricePoint {
  time: number;
  price: number;
}

export interface TradeExecutedEvent {
  tradeId: string;
  side: "BUY" | "SELL";
  userId: string;
  stockId: string;
  ticker: string;
  executedPrice: number;
  marketPrice: number;
  quantity: number;
  totalCost: number;
  wallet: number;
}
