import { useQuery } from "@tanstack/react-query";

export interface CoinMarketData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency: number;
  market_cap: number;
  sparkline_in_7d?: { price: number[] };
}

const COINGECKO_API = "https://api.coingecko.com/api/v3";

const COIN_IDS = [
  "bitcoin",
  "ethereum",
  "solana",
  "tether",
  "chainlink",
  "aave",
];

async function fetchMarketData(): Promise<CoinMarketData[]> {
  const ids = COIN_IDS.join(",");
  const res = await fetch(
    `${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=true&price_change_percentage=7d`
  );
  if (!res.ok) {
    throw new Error(`CoinGecko API error: ${res.status}`);
  }
  return res.json();
}

export function useCoinGeckoMarkets() {
  return useQuery({
    queryKey: ["coingecko-markets"],
    queryFn: fetchMarketData,
    refetchInterval: 60_000, // refresh every 60s
    staleTime: 30_000,
    retry: 2,
  });
}

// Map CoinGecko id → our display config
export const COIN_CONFIG: Record<string, { symbol: string; chain: string; amount: number; color: string }> = {
  bitcoin:   { symbol: "BTC",  chain: "BTC", amount: 0.35, color: "#f7931a" },
  ethereum:  { symbol: "ETH",  chain: "ETH", amount: 4.2,  color: "#627eea" },
  solana:    { symbol: "SOL",  chain: "SOL", amount: 85,   color: "#9945ff" },
  tether:    { symbol: "USDT", chain: "ETH", amount: 5200, color: "#26a17b" },
  chainlink: { symbol: "LINK", chain: "ETH", amount: 320,  color: "#2a5ada" },
  aave:      { symbol: "AAVE", chain: "ETH", amount: 15,   color: "#b6509e" },
};
