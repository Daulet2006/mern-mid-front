"use client";

import { usePexStore } from "@/store";
import type { PortfolioItem } from "@/store";

interface Props {
  portfolio: PortfolioItem[];
}

export default function PortfolioList({ portfolio }: Props) {
  const stocks = usePexStore((s) => s.stocks);

  if (portfolio.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        Your portfolio is empty. Buy some stocks to get started.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
              Ticker
            </th>
            <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
              Shares
            </th>
            <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
              Price
            </th>
            <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {portfolio.map((item) => {
            const stock = stocks.find((s) => s.ticker === item.ticker);
            const price = stock?.price ?? 0;
            const value = item.shares * price;

            return (
              <tr
                key={item._id}
                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-3 font-mono font-semibold tracking-wide">
                  {item.ticker}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {item.shares}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">
                  ${price.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">
                  ${value.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
