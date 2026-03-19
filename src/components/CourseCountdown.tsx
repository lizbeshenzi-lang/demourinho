import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const TARGET_DATE = new Date("2026-03-01T09:00:00+03:00");

const curriculum = [
  { module: "1", title: "Crypto Foundations", topics: "Blockchain, wallets, exchanges, security basics" },
  { module: "2", title: "Portfolio Construction", topics: "Asset allocation, diversification, the 30% rule" },
  { module: "3", title: "DeFi Deep Dive", topics: "Lending, yields, LP strategies, stETH, Aave, Aerodrome" },
  { module: "4", title: "Technical Analysis", topics: "Charts, indicators, support/resistance, entry/exit" },
  { module: "5", title: "Risk Management", topics: "Position sizing, stop-losses, bear market playbook" },
  { module: "6", title: "NFTs & Emerging Assets", topics: "NFT investing, RWA tokens, African market edge" },
  { module: "7", title: "Tax & Compliance", topics: "Kenya tax rules, global compliance, record keeping" },
  { module: "8", title: "Advanced Strategies", topics: "Leverage, options, MEV, arbitrage, yield farming" },
];

const CourseCountdown = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, TARGET_DATE.getTime() - Date.now());
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const isPast = TARGET_DATE.getTime() <= Date.now();

  return (
    <section className="py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-loss/10 text-loss text-sm font-semibold">
              <GraduationCap className="w-4 h-4" />
              {isPast ? "Course Is LIVE" : "Launching Soon"}
            </div>
            <h2 className="text-3xl lg:text-4xl font-display font-bold">
              Full Crypto Course — <span className="text-gradient">$500</span>
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              8 modules, 8+ hours, lifetime access. From zero to DeFi master with Demourinho.
            </p>
          </div>

          {/* Countdown */}
          {!isPast && (
            <div className="flex justify-center gap-4 mb-10">
              {Object.entries(timeLeft).map(([label, value]) => (
                <div key={label} className="bg-card border border-border rounded-xl p-4 min-w-[70px] text-center">
                  <div className="text-2xl lg:text-3xl font-display font-bold text-gradient">{String(value).padStart(2, "0")}</div>
                  <div className="text-xs text-muted-foreground capitalize mt-1">{label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Curriculum Grid */}
          <div className="grid sm:grid-cols-2 gap-3 mb-8">
            {curriculum.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card/80 border border-border rounded-lg p-4 flex items-start gap-3 hover:border-primary/30 transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  {item.module}
                </div>
                <div>
                  <h4 className="font-display font-semibold text-sm">{item.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.topics}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1"><Check className="w-4 h-4 text-gain" /> Lifetime access</span>
              <span className="flex items-center gap-1"><Check className="w-4 h-4 text-gain" /> Private community</span>
              <span className="flex items-center gap-1"><Check className="w-4 h-4 text-gain" /> Early bird: bonus 1-on-1</span>
              <span className="flex items-center gap-1"><Check className="w-4 h-4 text-gain" /> Certificate</span>
            </div>
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="glow-cyan text-base px-8">
                <TelegramIcon /> <span className="ml-2">DM @de_mourinho — Enroll $500</span>
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CourseCountdown;
