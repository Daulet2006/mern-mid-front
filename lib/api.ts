const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

type RequestOptions = RequestInit;

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const requestPath = path.startsWith("/") ? path : `/${path}`;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers ?? {}),
  };

  const res = await fetch(`${BASE_URL}${requestPath}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message ?? `HTTP ${res.status}`;
    throw new ApiError(message, res.status, data?.details);
  }

  return data as T;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface MeResponse {
  id: string;
  name: string;
  email: string;
  wallet: number;
}

export interface AuthResponse {
  user: MeResponse;
}

export interface SessionResponse {
  user: MeResponse;
}

export interface StockResponse {
  _id: string;
  ticker: string;
  price: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface TradeResponse {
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

export interface PortfolioItemResponse {
  _id: string;
  ticker: string;
  shares: number;
  stock: string;
}

export function register(name: string, email: string, password: string) {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function restoreSession() {
  return request<SessionResponse>("/api/auth/session");
}

export function logout() {
  return request<{ success: boolean }>("/api/auth/logout", { method: "POST" });
}

export function getMe() {
  return request<MeResponse>("/api/users/me");
}

export function getStocks() {
  return request<StockResponse[]>("/api/stocks");
}

export function createStock(ticker: string, price: number) {
  return request<StockResponse>("/api/stocks", {
    method: "POST",
    body: JSON.stringify({ ticker, price }),
  });
}

export function updatePrice(stockId: string, price: number) {
  return request<StockResponse>(`/api/stocks/${stockId}/price`, {
    method: "PATCH",
    body: JSON.stringify({ price }),
  });
}

export function buyStock(stockId: string, quantity: number) {
  return request<TradeResponse>("/api/trades/buy", {
    method: "POST",
    body: JSON.stringify({ stockId, quantity }),
  });
}

export function sellStock(stockId: string, quantity: number) {
  return request<TradeResponse>("/api/trades/sell", {
    method: "POST",
    body: JSON.stringify({ stockId, quantity }),
  });
}

export function getPortfolio() {
  return request<PortfolioItemResponse[]>("/api/trades/portfolio");
}
