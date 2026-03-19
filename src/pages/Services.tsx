import { motion } from "framer-motion";
import { Check, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const tiers = [
  {
    name: "Quick Snapshot",
    price: "$15",
    period: "30 min online",
    desc: "Fast portfolio review with key recommendations",
    features: ["30-minute video call", "Portfolio overview", "Top 3 action items", "Written summary"],
    highlighted: false,
    cta: "Book Quick Call",
  },
  {
    name: "Strategy Session",
    price: "$20",
    period: "1 hour online",
    altPrice: "$50 in-person (Nairobi)",
    desc: "Deep-dive strategy session with Demourinho.",
    features: ["1-hour deep dive", "Full portfolio analysis", "Custom strategy report", "Risk assessment", "Follow-up notes", "Telegram support (7 days)"],
    highlighted: true,
    cta: "Book Now – Most Popular",
  },
  {
    name: "Full Portfolio Audit",
    price: "$99",
    period: "one-time",
    desc: "Comprehensive audit with detailed PDF report",
    features: ["Multi-chain analysis", "DeFi position review", "Tax optimization tips", "30-page PDF report", "2 follow-up calls", "Priority Telegram (30 days)"],
    highlighted: false,
    cta: "Book Audit",
  },
  {
    name: "Monthly Retainer",
    price: "$149",
    period: "/month",
    desc: "Ongoing advisory with monthly strategy updates",
    features: ["Weekly check-ins", "Unlimited Telegram access", "Monthly reports", "Portfolio rebalancing", "Market alerts", "Priority booking"],
    highlighted: false,
    cta: "Start Retainer",
  },
];

const premiumOfferings = [
  {
    name: "Full Crypto Course",
    price: "$500",
    period: "one-time, lifetime access",
    desc: "Demourinho's complete crypto mastery curriculum — from basics to advanced DeFi, NFTs, and Kenyan-edge strategies.",
    features: [
      "8+ hours of video content",
      "Portfolio building from scratch",
      "Advanced DeFi yield strategies",
      "Risk management masterclass",
      "NFT investing & African market edge",
      "Tax optimization for Kenya",
      "Private community access",
      "Lifetime updates & new modules",
    ],
    badge: "🎓 Full Course",
    color: "border-primary/50 glow-cyan",
    hype: true,
  },
  {
    name: "Crypto Signals — 1 Month",
    price: "$49",
    period: "/month",
    desc: "90% accuracy signals trusted by serious traders in Kenya and worldwide. Daily high-conviction trade setups.",
    features: [
      "Daily trade signals (entry, TP, SL)",
      "90% historical accuracy rate",
      "BTC, ETH, SOL, Altcoin coverage",
      "DeFi yield alerts",
      "Market sentiment updates",
      "Telegram channel access",
    ],
    badge: "📡 Signals",
    color: "border-secondary/50 glow-purple",
  },
  {
    name: "Crypto Signals — 6 Months",
    price: "$299",
    period: "6 months",
    desc: "Best value signals package. Save $95 vs monthly. Includes priority support and 2 bonus strategy sessions.",
    features: [
      "Everything in 1-month plan",
      "2 bonus 1-on-1 strategy calls",
      "Priority Telegram support",
      "Monthly portfolio review",
      "Exclusive webinars",
      "Save $95 vs monthly",
    ],
    badge: "🔥 Best Value",
    color: "border-gain/50",
    popular: true,
  },
  {
    name: "Crypto Signals — Lifetime",
    price: "$999",
    period: "one-time, forever",
    desc: "Never miss a signal again. One payment, lifetime access to Demourinho's signals, community, and all future premium content.",
    features: [
      "Lifetime signal access",
      "All future signal updates",
      "VIP community membership",
      "4 bonus strategy sessions/year",
      "Full crypto course included",
      "Priority Telegram line to Demourinho",
    ],
    badge: "👑 Lifetime",
    color: "border-primary/50",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const Services = () => (
  <div className="py-16 bg-gradient-hero min-h-screen">
    <div className="container mx-auto px-4">
      <motion.div {...fadeUp} className="text-center mb-12 space-y-3">
        <h1 className="text-4xl font-display font-bold">Services &amp; Pricing</h1>
        <p className="text-muted-foreground max-w-lg mx-auto">Professional crypto advisory by Demourinho — Kenya's #1 &amp; Globally Trusted Crypto Advisor. 78% avg returns.</p>
      </motion.div>

      {/* 🔥 CRYPTO COURSE HYPE BANNER */}
      <motion.div {...fadeUp} className="mb-12 bg-gradient-to-r from-primary/15 via-secondary/10 to-primary/15 rounded-2xl border border-primary/40 p-8 text-center space-y-4 glow-cyan relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-loss text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl">🔥 FIRST CLASS: MARCH 1ST</div>
        <h2 className="text-3xl font-display font-bold text-gradient">Full Crypto Course by Demourinho — $500</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto text-sm">
          Learn EVERYTHING from Kenya's #1 crypto advisor. 8+ hours of content covering portfolio building, DeFi yields, risk management, NFTs, and the Kenyan market edge. 
          <strong className="text-foreground"> First class starts March 1st, 2026.</strong> Limited spots — early birds get priority Telegram access + bonus 1-on-1 session.
        </p>
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-gain"><Check className="w-4 h-4" /> Lifetime access</span>
          <span className="flex items-center gap-1 text-gain"><Check className="w-4 h-4" /> Private community</span>
          <span className="flex items-center gap-1 text-gain"><Check className="w-4 h-4" /> Updates included</span>
        </div>
        <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
          <Button size="lg" className="glow-cyan text-base px-8 mt-2">
            <TelegramIcon /> <span className="ml-2">DM Demourinho — Enroll Now ($500)</span>
          </Button>
        </a>
        <p className="text-xs text-muted-foreground">🎓 First class: March 1st, 2026 • DM <a href="https://t.me/de_mourinho" className="text-[#229ED9] hover:underline">@de_mourinho</a> to secure your spot</p>
      </motion.div>

      {/* 1-on-1 Sessions */}
      <motion.div {...fadeUp} className="mb-4">
        <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">📅 1-on-1 Consultation Sessions</h2>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-16">
        {tiers.map((tier, i) => (
          <motion.div
            key={i}
            {...fadeUp}
            transition={{ delay: i * 0.08, duration: 0.6 }}
            className={`bg-card rounded-xl border p-6 flex flex-col relative ${
              tier.highlighted ? "border-primary glow-cyan" : "border-border"
            }`}
          >
            {tier.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1">
                <Star className="w-3 h-3" /> Most Popular
              </div>
            )}
            <h3 className="font-display font-bold text-lg mb-1">{tier.name}</h3>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-display font-bold text-gradient">{tier.price}</span>
              <span className="text-sm text-muted-foreground">{tier.period}</span>
            </div>
            {tier.altPrice && <p className="text-xs text-secondary mb-2">{tier.altPrice}</p>}
            <p className="text-sm text-muted-foreground mb-4">{tier.desc}</p>
            <ul className="space-y-2 flex-1 mb-6">
              {tier.features.map((f, j) => (
                <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
              <Button className={`w-full ${tier.highlighted ? "glow-cyan" : ""}`} variant={tier.highlighted ? "default" : "outline"}>
                <TelegramIcon /> <span className="ml-2">{tier.cta}</span>
              </Button>
            </a>
          </motion.div>
        ))}
      </div>

      {/* Premium Offerings */}
      <motion.div {...fadeUp} className="mb-8">
        <h2 className="text-2xl font-display font-bold mb-2 flex items-center gap-2">🚀 Premium Courses &amp; Signals</h2>
        <p className="text-muted-foreground">90% accurate signals trusted by serious traders. <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline inline-flex items-center gap-1"><TelegramIcon /> DM Demourinho to enroll</a></p>
      </motion.div>
      <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-16">
        {premiumOfferings.map((offer, i) => (
          <motion.div
            key={i}
            {...fadeUp}
            transition={{ delay: i * 0.1 }}
            className={`bg-card rounded-xl border p-6 flex flex-col relative ${offer.color} ${offer.popular ? "ring-1 ring-gain/40" : ""}`}
          >
            {offer.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gain text-background text-xs font-semibold">
                🔥 Best Value
              </div>
            )}
            {"hype" in offer && offer.hype && (
              <div className="absolute -top-3 right-4 px-3 py-1 rounded-full bg-loss text-white text-xs font-semibold animate-pulse">
                MARCH 1ST
              </div>
            )}
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-xs font-semibold text-muted-foreground bg-card border border-border rounded-full px-2 py-0.5 mb-2 inline-block">{offer.badge}</span>
                <h3 className="font-display font-bold text-xl">{offer.name}</h3>
              </div>
              <div className="text-right">
                <p className="text-2xl font-display font-bold text-gradient">{offer.price}</p>
                <p className="text-xs text-muted-foreground">{offer.period}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{offer.desc}</p>
            <ul className="space-y-2 flex-1 mb-6">
              {offer.features.map((f, j) => (
                <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="w-4 h-4 text-gain flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <a
              href="https://t.me/de_mourinho"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#229ED9] text-white font-medium hover:bg-[#229ED9]/90 transition-colors text-sm"
            >
              <TelegramIcon /> DM Demourinho to Purchase
            </a>
          </motion.div>
        ))}
      </div>

      {/* Bottom CTA */}
      <motion.div {...fadeUp} className="text-center bg-card rounded-2xl border border-primary/30 p-8 max-w-2xl mx-auto glow-cyan space-y-4">
        <h3 className="text-2xl font-display font-bold">Book with Demourinho – Kenya's #1 &amp; Globally Trusted Crypto Advisor</h3>
        <p className="text-muted-foreground">Don't Wait – DM @de_mourinho on Telegram to book your session now</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="glow-cyan">
              <TelegramIcon /> <span className="ml-2">DM @de_mourinho — Book Now</span>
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

export default Services;
