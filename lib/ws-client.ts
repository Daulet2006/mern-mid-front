import type { TradeExecutedEvent } from "@/store";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? API_URL.replace(/^http/i, "ws");
const WS_PROTOCOL = process.env.NEXT_PUBLIC_WS_PROTOCOL ?? "pex-protocol";
const RECONNECT_DELAY_MS = 2500;
const MAX_RECONNECT_ATTEMPTS = 10;

type Message =
  | {
      type: "TICKER_UPDATE";
      payload: { ticker: string; price: number; timestamp: number };
    }
  | {
      type: "TRADE_EXECUTED";
      payload: TradeExecutedEvent;
    };

type Handlers = {
  onTickerUpdate: (payload: { ticker: string; price: number; timestamp: number }) => void;
  onTradeExecuted: (payload: TradeExecutedEvent) => void;
};

class WsClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private shouldReconnect = false;
  private handlers: Handlers | null = null;

  setHandlers(handlers: Handlers) {
    this.handlers = handlers;
  }

  connect() {
    this.shouldReconnect = true;
    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) return;

    this.ws = new WebSocket(WS_URL, [WS_PROTOCOL]);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      if (!this.handlers) return;

      try {
        const message = JSON.parse(String(event.data)) as Message;
        if (message.type === "TICKER_UPDATE") {
          this.handlers.onTickerUpdate(message.payload);
        }
        if (message.type === "TRADE_EXECUTED") {
          this.handlers.onTradeExecuted(message.payload);
        }
      } catch {
        // Ignore malformed message payloads
      }
    };

    this.ws.onclose = () => {
      this.ws = null;
      if (!this.shouldReconnect) return;

      if (this.reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        this.reconnectAttempts += 1;
        this.reconnectTimer = setTimeout(() => this.connect(), RECONNECT_DELAY_MS);
      }
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
  }
}

let instance: WsClient | null = null;

export const getWsClient = (): WsClient => {
  if (!instance) {
    instance = new WsClient();
  }
  return instance;
};
