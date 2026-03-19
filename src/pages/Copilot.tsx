import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, RefreshCw, Loader2, Sparkles, TrendingUp, Shield, Zap, ChevronDown, Copy, Check, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { useCoinGeckoMarkets, COIN_CONFIG } from "@/hooks/use-coingecko";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  agentType?: string;
  model?: string;
  timestamp: Date;
}

interface InsightCard {
  id: string;
  type: "opportunity" | "warning" | "tip" | "alert";
  title: string;
  body: string;
  confidence: number;
  action?: string;
  actionUrl?: string;
}

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const STARTER_QUESTIONS = [
  "What's the best DeFi yield strategy for my portfolio right now?",
  "Should I rotate any holdings given current market conditions?",
  "Analyze my BTC/ETH allocation and give me Demourinho's recommendation.",
  "What are the safest stablecoin yields on Base chain today?",
  "Generate a quick portfolio health report for me.",
];

const DEMO_INSIGHTS: InsightCard[] = [
  {
    id: "1",
    type: "opportunity",
    title: "High-Conviction Move: stETH Yield",
    body: "Rotate 12% from USDC to stETH on Aave (9.2% APY) — ETH sentiment bullish, LST yields elevated.",
    confidence: 84,
    action: "Swap on 1inch",
    actionUrl: "https://app.1inch.io",
  },
  {
    id: "2",
    type: "warning",
    title: "BTC Concentration Risk",
    body: "BTC represents 39.9% of portfolio — above the 30% max Demourinho recommends. Consider rebalancing.",
    confidence: 91,
    action: "DM Demourinho",
    actionUrl: "https://t.me/de_mourinho",
  },
  {
    id: "3",
    type: "tip",
    title: "SOL Opportunity Window",
    body: "SOL up 14% in 7 days with strong on-chain activity. Adding 5-8% exposure aligns with Demourinho's growth thesis.",
    confidence: 72,
    action: "Trade on Jupiter",
    actionUrl: "https://jup.ag",
  },
];

function insightTypeStyles(type: InsightCard["type"]) {
  switch (type) {
    case "opportunity": return { border: "border-gain/30", bg: "bg-gain/5", icon: TrendingUp, color: "text-gain", badge: "bg-gain/20 text-gain" };
    case "warning": return { border: "border-loss/30", bg: "bg-loss/5", icon: Shield, color: "text-loss", badge: "bg-loss/20 text-loss" };
    case "tip": return { border: "border-primary/30", bg: "bg-primary/5", icon: Sparkles, color: "text-primary", badge: "bg-primary/20 text-primary" };
    case "alert": return { border: "border-secondary/30", bg: "bg-secondary/5", icon: Zap, color: "text-secondary", badge: "bg-secondary/20 text-secondary" };
  }
}

function sanitizeText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function BoldText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <p className="text-sm text-muted-foreground leading-relaxed">
      {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-foreground">{part}</strong> : <span key={i}>{part}</span>)}
    </p>
  );
}

function MarkdownText({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (line.startsWith("### ")) return <h4 key={i} className="font-display font-bold text-sm mt-3">{line.slice(4)}</h4>;
        if (line.startsWith("## ")) return <h3 key={i} className="font-display font-bold text-base mt-3">{line.slice(3)}</h3>;
        if (line.startsWith("# ")) return <h2 key={i} className="font-display font-bold text-lg mt-3">{line.slice(2)}</h2>;
        if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="font-semibold text-sm">{line.slice(2, -2)}</p>;
        if (line.startsWith("- ") || line.startsWith("• ")) return <li key={i} className="ml-4 list-disc text-sm text-muted-foreground leading-relaxed">{line.slice(2)}</li>;
        if (/^\d+\. /.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground leading-relaxed">{line.replace(/^\d+\. /, "")}</li>;
        if (line.trim() === "") return <br key={i} />;
        if (line.startsWith("---")) return <hr key={i} className="border-border my-3" />;
        return <BoldText key={i} text={line} />;
      })}
    </div>
  );
}

const Copilot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `# Welcome to Demourinho AI Co-Pilot 🚀

I'm your AI-powered crypto advisor, custom-trained on Demourinho's 8+ years of winning strategies from Nairobi.

**What I can do:**
- Analyze your portfolio allocation in real-time
- Spot DeFi yield opportunities on Base, Solana & ETH
- Give you Demourinho's signature "Pointers" with confidence scores
- Generate personalized portfolio health reports
- Assess market sentiment and rebalancing signals

**How to get started:**
Use the demo portfolio data below, or connect your wallet on the Tracker page for personalized analysis. Ask me anything — I give full, uncut, detailed answers.

*Expert eyes on your crypto — built in Nairobi, trusted worldwide.*`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<InsightCard[]>(DEMO_INSIGHTS);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { data: marketData } = useCoinGeckoMarkets();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getPortfolioContext = useCallback(() => {
    if (!marketData) return null;
    const holdings = marketData
      .map((coin) => {
        const config = COIN_CONFIG[coin.id];
        if (!config) return null;
        return {
          symbol: config.symbol,
          name: coin.name,
          amount: config.amount,
          price: coin.current_price,
          value: config.amount * coin.current_price,
          change24h: coin.price_change_percentage_24h ?? 0,
          change7d: coin.price_change_percentage_7d_in_currency ?? 0,
        };
      })
      .filter(Boolean);
    const totalValue = holdings.reduce((s, h) => s + (h?.value ?? 0), 0);
    const change24h = holdings.reduce((s, h) => s + ((h?.change24h ?? 0) * (h?.value ?? 0)), 0) / totalValue;
    const change7d = holdings.reduce((s, h) => s + ((h?.change7d ?? 0) * (h?.value ?? 0)), 0) / totalValue;
    return { holdings, totalValue, change24h: change24h.toFixed(2), change7d: change7d.toFixed(2) };
  }, [marketData]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const portfolioContext = getPortfolioContext();

    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const resp = await fetch(`${SUPABASE_URL}/functions/v1/copilot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: text,
          agentType: "advisor",
          portfolioContext,
          stream: true,
        }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({ error: "Unknown error" }));
        if (resp.status === 429) {
          toast({ title: "Rate limit reached", description: "Please wait a moment before sending another message.", variant: "destructive" });
        } else if (resp.status === 402) {
          toast({ title: "AI credits exhausted", description: "Please add credits to continue using the AI Co-Pilot.", variant: "destructive" });
        } else {
          toast({ title: "AI Error", description: errData.error ?? "Something went wrong.", variant: "destructive" });
        }
        setIsLoading(false);
        return;
      }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantContent = "";
      const assistantId = crypto.randomUUID();

      setMessages((prev) => [...prev, {
        id: assistantId,
        role: "assistant",
        content: "",
        agentType: "advisor",
        model: "gemini-2.5-pro",
        timestamp: new Date(),
      }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              setMessages((prev) =>
                prev.map((m) => m.id === assistantId ? { ...m, content: assistantContent } : m)
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }
    } catch (err) {
      toast({ title: "Connection error", description: "Could not reach the AI service.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshInsights = async () => {
    setInsightsLoading(true);
    const portfolioContext = getPortfolioContext();
    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({
          message: "Generate 3 concise insight cards for this portfolio. Each must have: title (max 8 words), one-sentence body with specific numbers, confidence percentage (60-95), and whether it's an opportunity/warning/tip. Format as JSON array.",
          agentType: "data",
          portfolioContext,
          stream: false,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const content = data.content ?? "";
        const match = content.match(/\[[\s\S]*\]/);
        if (match) {
          try {
            const parsed = JSON.parse(match[0]);
            const newInsights: InsightCard[] = parsed.slice(0, 3).map((item: Record<string, unknown>, idx: number) => ({
              id: String(idx + Date.now()),
              type: (item.type as InsightCard["type"]) ?? "tip",
              title: String(item.title ?? "Market Insight"),
              body: String(item.body ?? ""),
              confidence: Number(item.confidence ?? 75),
              action: String(item.action ?? ""),
              actionUrl: String(item.actionUrl ?? ""),
            }));
            setInsights(newInsights);
          } catch {
            setInsights(DEMO_INSIGHTS);
          }
        }
      }
    } catch {
      // silently fail
    } finally {
      setInsightsLoading(false);
    }
  };

  const copyMessage = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-hero py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 border border-secondary/30 flex items-center justify-center">
              <Bot className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold flex items-center gap-2">
                Demourinho AI Co-Pilot
                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/20 text-secondary">LIVE</span>
              </h1>
              <p className="text-xs text-muted-foreground">Custom-trained on Demourinho's 8+ years of winning strategies • Multi-agent AI • Full uncut answers</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gain animate-pulse" />
              4 agents active
            </span>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Panel - FULL HEIGHT, NO TRUNCATION */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              {/* Messages - Much taller, scrollable, no truncation */}
              <div className="min-h-[60vh] max-h-[75vh] overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.role === "assistant"
                        ? "bg-secondary/10 border border-secondary/30"
                        : "bg-primary/10 border border-primary/30"
                    }`}>
                      {msg.role === "assistant" ? <Bot className="w-4 h-4 text-secondary" /> : <span className="text-xs font-bold text-primary">You</span>}
                    </div>
                    <div className={`flex-1 ${msg.role === "user" ? "max-w-[80%]" : ""} flex flex-col gap-1`}>
                      <div className={`rounded-2xl px-4 py-3 ${
                        msg.role === "user"
                          ? "bg-primary/10 border border-primary/20 text-foreground"
                          : "bg-surface border border-border"
                      }`}>
                        {msg.role === "assistant" ? (
                          <MarkdownText content={msg.content || "▋"} />
                        ) : (
                          <p className="text-sm">{msg.content}</p>
                        )}
                      </div>
                      {msg.role === "assistant" && msg.content && (
                        <button
                          onClick={() => copyMessage(msg.content, msg.id)}
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors ml-1"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-gain" /> : <Copy className="w-3 h-3" />}
                          {copiedId === msg.id ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-full bg-secondary/10 border border-secondary/30 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-secondary" />
                    </div>
                    <div className="flex items-center gap-2 bg-surface border border-border rounded-2xl px-4 py-3">
                      <Loader2 className="w-4 h-4 animate-spin text-secondary" />
                      <span className="text-sm text-muted-foreground">Agents thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex gap-3">
                  <Textarea
                    placeholder="Ask Demourinho AI anything about your crypto..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                    className="bg-surface border-border resize-none min-h-[52px] max-h-40"
                    rows={2}
                  />
                  <Button
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim() || isLoading}
                    className="glow-purple bg-secondary hover:bg-secondary/90 text-background self-end"
                    size="icon"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> 100% free • No paywall • Full uncut AI answers • Not financial advice
                </p>
              </div>
            </div>

            {/* Starter Questions */}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Quick Questions</p>
              <div className="flex flex-wrap gap-2">
                {STARTER_QUESTIONS.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    disabled={isLoading}
                    className="text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:border-secondary/40 hover:bg-secondary/5 transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Telegram CTA instead of paywall */}
            <div className="bg-[#229ED9]/5 rounded-xl border border-[#229ED9]/30 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <TelegramIcon />
                <div>
                  <p className="text-sm font-semibold text-[#229ED9]">Want Demourinho's personal review?</p>
                  <p className="text-xs text-muted-foreground">DM @de_mourinho on Telegram for a 1-on-1 session from $20.</p>
                </div>
              </div>
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="flex-shrink-0 bg-[#229ED9] hover:bg-[#229ED9]/90 text-white">
                  DM Now
                </Button>
              </a>
            </div>
          </div>

          {/* Right Panel: Live Insights */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                Demourinho Insights
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={refreshInsights}
                disabled={insightsLoading}
                className="text-muted-foreground"
              >
                {insightsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              </Button>
            </div>

            <AnimatePresence mode="popLayout">
              {insights.map((insight) => {
                const styles = insightTypeStyles(insight.type);
                const Icon = styles.icon;
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={`bg-card rounded-xl border ${styles.border} ${styles.bg} p-4 space-y-3`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${styles.color} flex-shrink-0`} />
                        <p className="text-sm font-semibold leading-tight">{insight.title}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${styles.badge} flex-shrink-0`}>
                        {insight.confidence}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{insight.body}</p>
                    {insight.action && insight.actionUrl && (
                      insight.actionUrl.startsWith("/") ? (
                        <Link to={insight.actionUrl}>
                          <Button variant="outline" size="sm" className="w-full text-xs h-7">
                            {insight.action} <ExternalLink className="ml-1 w-3 h-3" />
                          </Button>
                        </Link>
                      ) : (
                        <a href={insight.actionUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="w-full text-xs h-7">
                            {insight.action} <ExternalLink className="ml-1 w-3 h-3" />
                          </Button>
                        </a>
                      )
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Agent Status */}
            <div className="bg-card rounded-xl border border-border p-4 space-y-3">
              <h3 className="text-sm font-semibold">Active Agents</h3>
              {[
                { name: "Data Agent", model: "Gemini 2.5 Flash", status: "ready" },
                { name: "Sentiment Agent", model: "Gemini 3 Flash", status: "ready" },
                { name: "Analysis Agent", model: "GPT-5.2", status: "ready" },
                { name: "Advisor Agent", model: "Gemini 2.5 Pro", status: "ready" },
              ].map((agent) => (
                <div key={agent.name} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium">{agent.name}</p>
                    <p className="text-[10px] text-muted-foreground">{agent.model}</p>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] text-gain">
                    <span className="w-1.5 h-1.5 rounded-full bg-gain animate-pulse" />
                    ready
                  </span>
                </div>
              ))}
            </div>

            {/* Generate Report Button */}
            <Button className="w-full glow-cyan" onClick={() => sendMessage("Generate a comprehensive daily portfolio summary report. Include allocation analysis, performance metrics, top opportunities, and risk flags. Give FULL detailed reasoning. Sign it as Demourinho + AI Co-Pilot.")}>
              <FileText className="mr-2 w-4 h-4" /> Generate Daily Summary
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Copilot;
