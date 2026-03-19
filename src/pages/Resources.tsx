import { motion } from "framer-motion";
import { BookOpen, Clock, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import NewsletterForm from "@/components/NewsletterForm";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const articles = [
  { title: "2026 DeFi Yield Farming Guide for Kenyans", category: "DeFi", readTime: "12 min", excerpt: "A complete breakdown of the best yield farming strategies accessible from Kenya, including risk analysis and recommended protocols." },
  { title: "How to Tax-Optimize Your Crypto in Kenya", category: "Tax", readTime: "8 min", excerpt: "Navigate Kenya's evolving crypto tax landscape. Learn what you need to report and strategies to minimize your tax burden legally." },
  { title: "Solana vs Ethereum: Where to Allocate in 2026", category: "Strategy", readTime: "10 min", excerpt: "Demourinho's analysis of the two leading smart contract platforms and how to balance your allocation for maximum returns." },
  { title: "Bitcoin Halving 2028: Start Preparing Now", category: "Bitcoin", readTime: "7 min", excerpt: "Why the next halving cycle matters and how to position your portfolio 2 years in advance for maximum gains." },
  { title: "NFTs Are Not Dead: A Kenyan Collector's Guide", category: "NFTs", readTime: "9 min", excerpt: "Discover emerging NFT markets, African art on-chain, and how to build a valuable collection without breaking the bank." },
  { title: "Stablecoin Strategies for Passive Income", category: "Income", readTime: "6 min", excerpt: "How to earn 5-12% APY on stablecoins safely, perfect for risk-averse investors seeking consistent returns." },
];

const actionableTips = [
  { emoji: "💰", title: "This Week: Stake ETH via Lido", tip: "Current stETH yield: ~9.2% APY. Deposit on Aave for additional borrow power. Demourinho's #1 safe yield play." },
  { emoji: "⚠️", title: "Risk Alert: Memecoin Season", tip: "Memecoins pumping 200%+ — Demourinho says: avoid unless < 2% of portfolio. Capital preservation always comes first." },
  { emoji: "🔄", title: "Rebalance Trigger: BTC > 40%", tip: "If BTC exceeds 40% of your portfolio, rotate profits into SOL or stablecoins. The 30% rule is non-negotiable." },
  { emoji: "🇰🇪", title: "Kenya Edge: M-Pesa to Crypto", tip: "Use Binance P2P with M-Pesa for lowest fees. Convert to USDT, then deploy to DeFi on Base chain." },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const Resources = () => (
  <div className="py-16 bg-gradient-hero min-h-screen">
    <div className="container mx-auto px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12 space-y-3">
        <h1 className="text-4xl font-display font-bold">Resources &amp; Insights</h1>
        <p className="text-muted-foreground max-w-lg mx-auto">Expert analysis and guides by Demourinho — Kenya's #1 &amp; Globally Trusted Crypto Advisor.</p>
      </motion.div>

      {/* Actionable Tips This Week */}
      <motion.div {...fadeUp} className="mb-12">
        <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2"><Zap className="w-5 h-5 text-primary" /> Actionable Tips This Week</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {actionableTips.map((tip, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-5 hover:border-primary/30 transition-colors">
              <span className="text-2xl mb-2 block">{tip.emoji}</span>
              <h3 className="font-display font-semibold text-sm mb-1 text-primary">{tip.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{tip.tip}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Newsletter */}
      <motion.div {...fadeUp} className="max-w-2xl mx-auto mb-12 bg-card rounded-xl border border-primary/30 p-6 text-center space-y-4 glow-cyan">
        <h3 className="font-display font-semibold text-xl">📬 Demourinho's Free Daily Insights</h3>
        <p className="text-sm text-muted-foreground">Get market analysis, portfolio tips, signals, and exclusive strategies delivered free to your inbox.</p>
        <NewsletterForm source="resources" />
      </motion.div>

      {/* Telegram CTA */}
      <motion.div {...fadeUp} className="max-w-2xl mx-auto mb-12 bg-[#229ED9]/5 rounded-xl border border-[#229ED9]/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-display font-semibold flex items-center gap-2"><TelegramIcon /> Demourinho's Telegram Channel</p>
          <p className="text-sm text-muted-foreground mt-1">Daily insights, signals &amp; community. Join thousands of Kenyan &amp; global traders.</p>
        </div>
        <a
          href="https://t.me/+L5knNul4BmQ1ODA0"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#229ED9] text-white font-medium hover:bg-[#229ED9]/90 transition-colors text-sm"
        >
          <TelegramIcon /> Join Free Channel
        </a>
      </motion.div>

      {/* Articles Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {articles.map((article, i) => (
          <motion.article key={i} {...fadeUp} transition={{ delay: i * 0.08, duration: 0.6 }} className="bg-card rounded-xl border border-border p-6 flex flex-col hover:border-primary/30 transition-colors group cursor-pointer">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">{article.category}</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
            </div>
            <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-primary transition-colors">{article.title}</h3>
            <p className="text-sm text-muted-foreground flex-1">{article.excerpt}</p>
            <div className="mt-4 text-primary text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
              Read More <ArrowRight className="w-4 h-4" />
            </div>
          </motion.article>
        ))}
      </div>

      {/* Bottom CTA */}
      <motion.div {...fadeUp} className="mt-16 text-center bg-card rounded-2xl border border-border p-8 max-w-2xl mx-auto space-y-4">
        <h3 className="text-2xl font-display font-bold">Ready for Personalized Strategy?</h3>
        <p className="text-muted-foreground text-sm">DM @de_mourinho on Telegram to book your 1-on-1 session</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
            <Button className="glow-cyan">
              <TelegramIcon /> <span className="ml-2">DM @de_mourinho — Book $20</span>
            </Button>
          </a>
          <a
            href="https://t.me/+L5knNul4BmQ1ODA0"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 font-medium hover:bg-[#229ED9]/20 transition-colors"
          >
            <TelegramIcon /> Join Free Channel
          </a>
        </div>
      </motion.div>
    </div>
  </div>
);

export default Resources;
