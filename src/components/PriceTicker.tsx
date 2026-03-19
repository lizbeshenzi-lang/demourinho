import { useCoinGeckoMarkets } from "@/hooks/use-coingecko";
import { TrendingUp, TrendingDown } from "lucide-react";

const PriceTicker = () => {
  const { data: coins, isLoading } = useCoinGeckoMarkets();

  if (isLoading || !coins) {
    return (
      <div className="bg-background/95 border-b border-border py-1.5 overflow-hidden">
        <div className="flex items-center gap-6 animate-pulse px-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-muted" />
              <div className="w-16 h-3 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const tickerItems = [...coins, ...coins];

  return (
    <div className="bg-background/95 border-b border-border py-1.5 overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10" />
      <div className="flex items-center gap-8 animate-ticker whitespace-nowrap">
        {tickerItems.map((coin, i) => {
          const isUp = coin.price_change_percentage_24h >= 0;
          return (
            <div key={`${coin.id}-${i}`} className="flex items-center gap-2 text-xs flex-shrink-0">
              <img src={coin.image} alt={coin.symbol} className="w-4 h-4 rounded-full" />
              <span className="font-semibold text-foreground uppercase">{coin.symbol}</span>
              <span className="text-muted-foreground">${coin.current_price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              <span className={`flex items-center gap-0.5 font-medium ${isUp ? "text-gain" : "text-loss"}`}>
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(coin.price_change_percentage_24h).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PriceTicker;
