import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Wallet, Search, TrendingUp, TrendingDown, Info, PieChart as PieIcon, RefreshCw, Loader2, Bot, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Link } from "react-router-dom";
import { useCoinGeckoMarkets, COIN_CONFIG } from "@/hooks/use-coingecko";
import { Skeleton } from "@/components/ui/skeleton";
import { useWalletBalances } from "@/hooks/use-wallet-balances";
import WalletConnectButton from "@/components/WalletConnectButton";

const insights = [
  { text: "Your BTC allocation is high — Demourinho recommends diversifying with 8% SOL exposure for balanced growth.", type: "warning" },
  { text: "ETH staking could yield an additional 4.2% APY on your holdings. Book a call with Demourinho to set it up.", type: "tip" },
];

const timeRanges = ["24H", "7D", "30D", "90D", "ALL"];

const Tracker = () => {
  const [address, setAddress] = useState("");
  const [activeRange, setActiveRange] = useState("30D");
  const { data: marketData, isLoading, isError, refetch, isFetching } = useCoinGeckoMarkets();
  const { isConnected: walletConnected, address: walletAddress, balances, isLoading: walletLoading } = useWalletBalances();

  interface Holding {
    id: string;
    symbol: string;
    name: string;
    chain: string;
    amount: number;
    price: number;
    value: number;
    change24h: number;
    change7d: number;
    color: string;
    image: string;
    sparkline: number[];
  }

  const holdings = useMemo((): Holding[] => {
    if (!marketData) return [];
    return marketData
      .map((coin) => {
        const config = COIN_CONFIG[coin.id];
        if (!config) return null;
        const value = config.amount * coin.current_price;
        return {
          id: coin.id,
          symbol: config.symbol,
          name: coin.name,
          chain: config.chain,
          amount: config.amount,
          price: coin.current_price,
          value,
          change24h: coin.price_change_percentage_24h ?? 0,
          change7d: coin.price_change_percentage_7d_in_currency ?? 0,
          color: config.color,
          image: coin.image,
          sparkline: coin.sparkline_in_7d?.price ?? [],
        } as Holding;
      })
      .filter((h): h is Holding => h !== null);
  }, [marketData]);

  const totalValue = useMemo(() => holdings.reduce((s, h) => s + h.value, 0), [holdings]);
  const pieData = useMemo(() => holdings.map((h) => ({ name: h.symbol, value: h.value, color: h.color })), [holdings]);

  // Use BTC sparkline as "portfolio performance" proxy
  const performanceData = useMemo(() => {
    if (!holdings.length) return [];
    const btc = holdings.find((h) => h.symbol === "BTC");
    const sparkline = btc?.sparkline ?? [];
    if (!sparkline.length) return [];
    // Sample every ~2 points for a smooth chart
    return sparkline.filter((_, i) => i % 2 === 0).map((price, i) => ({
      day: `${i}h`,
      value: price * (totalValue / (btc?.price ?? 1)) * 0.01, // Scale to portfolio
    }));
  }, [holdings, totalValue]);

  return (
    <div className="py-8 bg-gradient-hero min-h-screen">
      <div className="container mx-auto px-4 space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-display font-bold">Portfolio Tracker</h1>
            <div className="flex items-center gap-2">
              {!isLoading && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-gain animate-pulse-glow" />
                  Live prices via CoinGecko
                </span>
              )}
              <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching} className="text-muted-foreground">
                {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Enter wallet address (0x...)"
                value={walletConnected ? (walletAddress ?? "") : address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={walletConnected}
                className="pl-10 bg-card border-border"
              />
            </div>
            <WalletConnectButton />
          </div>
          {walletConnected && balances.length > 0 && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-sm">
              <p className="text-primary font-semibold flex items-center gap-2">
                <Wallet className="w-4 h-4" /> Wallet Connected — Live Balances
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {balances.map((b) => (
                  <span key={b.symbol} className="text-xs bg-card px-3 py-1 rounded-full border border-border">
                    {b.balanceFormatted.toFixed(4)} {b.symbol} <span className="text-muted-foreground">({b.chain})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          {!walletConnected && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Info className="w-3 h-3" /> 100% read-only • We never store keys or access funds • Demo data shown below
            </p>
          )}
          {walletLoading && (
            <p className="text-xs text-muted-foreground animate-pulse">Fetching on-chain balances…</p>
          )}
        </motion.div>

        {(true) && (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl bg-card" />
                ))
              ) : (
                [
                  { label: "Total Value", value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, sub: null },
                  { label: "24h Change", value: holdings.length ? `${((holdings.reduce((s, h) => s + h.change24h * h.value, 0) / totalValue)).toFixed(2)}%` : "—", sub: null, positive: (holdings.reduce((s, h) => s + h.change24h * h.value, 0) / totalValue) >= 0 },
                  { label: "7d Change", value: holdings.length ? `${((holdings.reduce((s, h) => s + h.change7d * h.value, 0) / totalValue)).toFixed(2)}%` : "—", sub: null, positive: (holdings.reduce((s, h) => s + h.change7d * h.value, 0) / totalValue) >= 0 },
                  { label: "Assets", value: `${holdings.length}`, sub: "tracked coins" },
                ].map((stat, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-card rounded-xl border border-border p-4">
                    <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                    <p className={`text-xl font-display font-bold ${stat.positive !== undefined ? (stat.positive ? "text-gain" : "text-loss") : ""}`}>{stat.value}</p>
                    {stat.sub && <p className="text-xs mt-1 text-muted-foreground">{stat.sub}</p>}
                  </motion.div>
                ))
              )}
            </div>

            {/* Demourinho Insights + AI CTA */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-secondary" /> Demourinho Insights
                </p>
                <Link to="/copilot">
                  <Button variant="outline" size="sm" className="text-xs h-7 border-secondary/30 hover:bg-secondary/10 text-secondary">
                    <Bot className="mr-1 w-3 h-3" /> Full AI Co-Pilot
                  </Button>
                </Link>
              </div>
              {insights.map((insight, i) => (
                <div key={i} className="bg-secondary/5 border border-secondary/20 rounded-lg px-4 py-3 text-sm text-muted-foreground flex items-start gap-3">
                  <span className="text-secondary text-lg">💡</span>
                  <span>{insight.text}</span>
                </div>
              ))}
            </div>

            {isError && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3 text-sm text-destructive">
                Failed to fetch live prices from CoinGecko. Showing may be stale. <button onClick={() => refetch()} className="underline ml-1">Retry</button>
              </div>
            )}

            {/* Chart + Allocation */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold">Performance</h3>
                  <div className="flex gap-1">
                    {timeRanges.map((r) => (
                      <button key={r} onClick={() => setActiveRange(r)} className={`px-3 py-1 text-xs rounded-md transition-colors ${activeRange === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-64">
                  {isLoading ? (
                    <Skeleton className="w-full h-full rounded-lg bg-surface" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={performanceData}>
                        <defs>
                          <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(183, 100%, 50%)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(183, 100%, 50%)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="hsl(222, 20%, 18%)" strokeDasharray="3 3" />
                        <XAxis dataKey="day" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip contentStyle={{ background: "hsl(222, 30%, 10%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(210, 40%, 93%)" }} formatter={(v: number) => [`$${v.toFixed(0)}`, "Value"]} />
                        <Area type="monotone" dataKey="value" stroke="hsl(183, 100%, 50%)" fill="url(#perfGrad)" strokeWidth={2} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6">
                <h3 className="font-display font-semibold mb-4 flex items-center gap-2"><PieIcon className="w-4 h-4 text-primary" /> Allocation</h3>
                {isLoading ? (
                  <Skeleton className="w-full h-48 rounded-lg bg-surface" />
                ) : (
                  <>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" stroke="none">
                            {pieData.map((entry, i) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 mt-2">
                      {pieData.map((item) => (
                        <div key={item.name} className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            {item.name}
                          </span>
                          <span className="text-muted-foreground">{((item.value / totalValue) * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Holdings Table */}
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-display font-semibold">Holdings</h3>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/copilot">Ask Demourinho AI</Link>
                  </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-muted-foreground border-b border-border">
                      <th className="text-left px-4 py-3 font-medium">Asset</th>
                      <th className="text-right px-4 py-3 font-medium">Amount</th>
                      <th className="text-right px-4 py-3 font-medium">Price</th>
                      <th className="text-right px-4 py-3 font-medium">Value</th>
                      <th className="text-right px-4 py-3 font-medium">24h</th>
                      <th className="text-right px-4 py-3 font-medium">7d</th>
                      <th className="text-right px-4 py-3 font-medium">Alloc</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <tr key={i} className="border-b border-border/50">
                          <td colSpan={7} className="px-4 py-3"><Skeleton className="h-6 w-full bg-surface" /></td>
                        </tr>
                      ))
                    ) : (
                      holdings.map((h) => (
                        <tr key={h.symbol} className="border-b border-border/50 hover:bg-surface transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <img src={h.image} alt={h.name} className="w-7 h-7 rounded-full" />
                              <div>
                                <p className="font-medium">{h.symbol}</p>
                                <p className="text-xs text-muted-foreground">{h.chain}</p>
                              </div>
                            </div>
                          </td>
                          <td className="text-right px-4 py-3">{h.amount.toLocaleString()}</td>
                          <td className="text-right px-4 py-3">${h.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                          <td className="text-right px-4 py-3 font-medium">${h.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                          <td className={`text-right px-4 py-3 ${h.change24h >= 0 ? "text-gain" : "text-loss"}`}>
                            <span className="flex items-center justify-end gap-1">
                              {h.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              {Math.abs(h.change24h).toFixed(2)}%
                            </span>
                          </td>
                          <td className={`text-right px-4 py-3 ${h.change7d >= 0 ? "text-gain" : "text-loss"}`}>
                            {h.change7d >= 0 ? "+" : ""}{h.change7d.toFixed(2)}%
                          </td>
                          <td className="text-right px-4 py-3 text-muted-foreground">{((h.value / totalValue) * 100).toFixed(1)}%</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Tracker;
