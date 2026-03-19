import { motion } from "framer-motion";
import { Award, TrendingUp, Shield, Users, Globe, Zap, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import demourinhoPhoto from "@/assets/demourinho-photo.jpg";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const timeline = [
  { year: "2018", event: "Started personal crypto investing with Bitcoin & Ethereum" },
  { year: "2019", event: "Began managing portfolios for friends and family, 35% returns" },
  { year: "2020", event: "Expanded to DeFi yield farming, managed $500K+ across 20 clients" },
  { year: "2021", event: "Achieved 82% portfolio growth during bull market while managing risk" },
  { year: "2022", event: "Preserved 90% of client capital during market crash through hedging" },
  { year: "2023", event: "Launched Demourinho Crypto Advisors in Nairobi, expanded to 200+ clients" },
  { year: "2024", event: "Surpassed 400 clients, added Solana & Base chain strategies" },
  { year: "2025", event: "500+ active clients, 78% average annual returns across all portfolios" },
  { year: "2026", event: "Launching Full Crypto Course — First class March 1st! 🔥" },
];

const whyDemourinho = [
  { icon: TrendingUp, title: "Proven Track Record", desc: "78%+ average annual returns across 500+ client portfolios" },
  { icon: Shield, title: "Risk-First Approach", desc: "Preserved 90% of client capital during the 2022 crash" },
  { icon: Globe, title: "Multi-Chain Expert", desc: "Deep expertise in ETH, SOL, BTC, Base, DeFi, NFTs" },
  { icon: Users, title: "Personal Attention", desc: "Every client gets personalized 1-on-1 strategy sessions" },
  { icon: Award, title: "Kenya's #1 & Globally Trusted", desc: "8+ years experience, Nairobi-based, serving clients worldwide" },
  { icon: Zap, title: "Accessible Pricing", desc: "World-class advice starting at just $20 per session" },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const About = () => (
  <div className="bg-gradient-hero min-h-screen">
    {/* Hero */}
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="relative">
            <div className="relative rounded-2xl overflow-hidden border-2 border-primary/30 shadow-lg shadow-primary/10 glow-cyan max-w-md mx-auto">
              <img src={demourinhoPhoto} alt="Demourinho — Kenya's #1 & Globally Trusted Crypto Advisor" className="w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-xs font-semibold text-center bg-background/80 backdrop-blur-sm rounded-lg py-2 px-3 text-gradient">
                  Demourinho – Kenya's #1 &amp; Globally Trusted Crypto Advisor
                </p>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="space-y-5">
            <span className="text-primary text-sm font-semibold uppercase tracking-wider">Kenya's #1 &amp; Globally Trusted Crypto Advisor</span>
            <h1 className="text-4xl lg:text-5xl font-display font-bold">Demourinho</h1>
            <p className="text-lg text-muted-foreground italic">"Expert eyes on your crypto — built in Nairobi, trusted worldwide."</p>
            <p className="text-muted-foreground leading-relaxed">
              Demourinho is Kenya's #1 and globally trusted crypto portfolio manager with over 8 years of real-world experience. He specializes in Ethereum, Solana, Base, Bitcoin, DeFi protocols, NFTs, and yield strategies — delivering an average <strong className="text-gain">78%+ annual returns</strong> while maintaining disciplined risk management.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Based in Nairobi, Kenya, Demourinho is passionate about making world-class crypto advisory accessible to Kenyans and Africans everywhere. <strong className="text-foreground">Full Crypto Course launching March 1st, 2026!</strong>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
                <Button className="glow-cyan"><TelegramIcon /> <span className="ml-2">DM @de_mourinho — Book $20</span></Button>
              </a>
              <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 font-medium hover:bg-[#229ED9]/20 transition-colors text-sm">
                <TelegramIcon /> Join Channel
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>

    {/* Timeline */}
    <section className="py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold">The Journey</h2>
        </motion.div>
        <div className="space-y-0 relative before:absolute before:left-[19px] md:before:left-1/2 before:top-0 before:bottom-0 before:w-px before:bg-border">
          {timeline.map((item, i) => (
            <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.08, duration: 0.5 }} className={`relative flex items-start gap-4 pb-8 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
              <div className="hidden md:block md:flex-1" />
              <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0 z-10">
                {item.year.slice(2)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary">{item.year}</p>
                <p className="text-sm text-muted-foreground">{item.event}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Why Demourinho */}
    <section className="py-16 bg-card/30">
      <div className="container mx-auto px-4">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold">Why Choose Demourinho</h2>
          <p className="text-muted-foreground mt-2">Kenya's #1 &amp; Globally Trusted Crypto Advisor</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {whyDemourinho.map((item, i) => (
            <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.08, duration: 0.6 }} className="bg-card rounded-xl border border-border p-6 space-y-3">
              <item.icon className="w-8 h-8 text-primary" />
              <h3 className="font-display font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Contact */}
    <section className="py-16">
      <div className="container mx-auto px-4 text-center space-y-6 max-w-lg">
        <h2 className="text-3xl font-display font-bold">Get in Touch</h2>
        <p className="text-muted-foreground">Ready to take your crypto portfolio to the next level? DM Demourinho on Telegram.</p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 flex-wrap">
          <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#229ED9] text-white font-semibold hover:bg-[#229ED9]/90 transition-colors shadow-lg">
            <TelegramIcon /> DM @de_mourinho
          </a>
          <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 hover:bg-[#229ED9]/20 transition-colors">
            <TelegramIcon /> Telegram Channel
          </a>
          <a href="mailto:kitwikila@gmail.com" className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-card border border-border text-foreground hover:border-primary/30 transition-colors">
            ✉️ kitwikila@gmail.com
          </a>
          <a href="https://wa.me/254713017226" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-muted/30 text-muted-foreground text-xs border border-border">
            💬 WhatsApp (alt)
          </a>
        </div>

        <div className="bg-card rounded-xl border border-primary/30 p-6 text-center space-y-3 mt-6 glow-cyan">
          <p className="font-display font-bold text-lg">Book with Demourinho – Kenya's #1 &amp; Globally Trusted Crypto Advisor</p>
          <p className="text-sm text-muted-foreground">DM @de_mourinho on Telegram — sessions from $20</p>
          <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
            <Button className="glow-cyan w-full"><TelegramIcon /> <span className="ml-2">DM @de_mourinho Now</span></Button>
          </a>
        </div>
      </div>
    </section>
  </div>
);

export default About;
