"use client";

import { useMemo } from "react";
import { Area, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { usePexStore } from "@/store";

interface Props {
  ticker: string | null;
}

export default function MarketChart({ ticker }: Props) {
  const stocks = usePexStore((s) => s.stocks);
  const priceHistoryByTicker = usePexStore((s) => s.priceHistoryByTicker);

  const stock = ticker ? stocks.find((item) => item.ticker === ticker) : null;
  const points = ticker ? priceHistoryByTicker[ticker] ?? [] : [];

  const data = useMemo(() => {
    if (points.length > 0) {
      return points.map((point) => ({
        ts: point.time,
        time: new Date(point.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        price: point.price,
      }));
    }

    if (!stock) return [];

    return [
      {
        time: "Now",
        ts: Date.now(),
        price: stock.price,
      },
    ];
  }, [points, stock]);

  const trend = useMemo(() => {
    if (data.length < 2) return "flat" as const;
    const prev = data[data.length - 2].price;
    const current = data[data.length - 1].price;
    if (current > prev) return "up" as const;
    if (current < prev) return "down" as const;
    return "flat" as const;
  }, [data]);

  const lineColor =
    trend === "up" ? "hsl(142 72% 42%)" : trend === "down" ? "hsl(0 74% 52%)" : "hsl(var(--chart-1))";
  const areaColor =
    trend === "up" ? "hsla(142, 72%, 42%, 0.12)" : trend === "down" ? "hsla(0, 74%, 52%, 0.12)" : "hsla(215, 20%, 65%, 0.12)";

  if (!ticker || data.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        Select a stock to see real-time price history.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{ticker} Price</h3>
        <span
          className={`font-mono text-sm ${trend === "up" ? "text-emerald-600" : trend === "down" ? "text-red-600" : "text-muted-foreground"}`}
        >
          {stock ? `$${stock.price.toFixed(2)}` : "-"}
        </span>
      </div>

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
            <defs>
              <linearGradient id="priceArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={areaColor} stopOpacity={1} />
                <stop offset="95%" stopColor={areaColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis
              dataKey="price"
              width={64}
              domain={["dataMin - 0.75", "dataMax + 0.75"]}
              tickFormatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Tooltip
              formatter={(value: number) => [`$${value.toFixed(2)}`, "Price"]}
              labelFormatter={(label: string) => `Time: ${label}`}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke="none"
              fill="url(#priceArea)"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={lineColor}
              strokeWidth={2.25}
              dot={false}
              isAnimationActive
              animationDuration={450}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
