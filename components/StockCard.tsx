"use client";

import { useEffect, useRef, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Stock } from "@/store";

interface StockCardProps {
  stock: Stock;
  onSelect?: (stock: Stock) => void;
  onBuy?: (stock: Stock) => void;
  isOwner?: boolean;
  onUpdatePrice?: (stock: Stock) => void;
}

export default function StockCard({
  stock,
  onSelect,
  onBuy,
  isOwner,
  onUpdatePrice,
}: StockCardProps) {
  const prevPrice = useRef(stock.price);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  // Detect price change and trigger flash animation
  useEffect(() => {
    if (prevPrice.current === stock.price) return;
    const dir = stock.price > prevPrice.current ? "up" : "down";
    setFlash(dir);
    prevPrice.current = stock.price;
    const t = setTimeout(() => setFlash(null), 800);
    return () => clearTimeout(t);
  }, [stock.price]);

  const isUp = flash === "up";
  const isDown = flash === "down";

  return (
    <div
      onClick={() => onSelect?.(stock)}
      className={cn(
        "group relative flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-sm transition-all",
        isUp && "price-flash-up",
        isDown && "price-flash-down"
      )}
    >
      {/* Ticker + trend icon */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm font-bold tracking-widest text-foreground">
          {stock.ticker}
        </span>
        {flash === "up" && (
          <TrendingUp className="h-4 w-4 text-price-up" aria-hidden="true" />
        )}
        {flash === "down" && (
          <TrendingDown className="h-4 w-4 text-price-down" aria-hidden="true" />
        )}
      </div>

      {/* Price */}
      <p
        className={cn(
          "font-mono text-2xl font-semibold tabular-nums transition-colors",
          flash === "up" && "text-price-up",
          flash === "down" && "text-price-down",
          !flash && "text-foreground"
        )}
      >
        ${stock.price.toFixed(2)}
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        {onBuy && (
          <button
            onClick={() => onBuy(stock)}
            className="flex-1 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Buy
          </button>
        )}
        {isOwner && onUpdatePrice && (
          <button
            onClick={() => onUpdatePrice(stock)}
            className="flex-1 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Update Price
          </button>
        )}
      </div>
    </div>
  );
}
