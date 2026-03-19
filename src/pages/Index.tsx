import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Star, TrendingUp, Shield, Users, ChevronRight, Bot, Send, Wallet, BookOpen, Newspaper, Zap, LogIn, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area } from "recharts";
import heroBg from "@/assets/hero-bg.jpg";
import demourinhoPhoto from "@/assets/demourinho-photo.jpg";
import NewsletterForm from "@/components/NewsletterForm";
import AnimatedCounter from "@/components/AnimatedCounter";
import CourseCountdown from "@/components/CourseCountdown";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const portfolioData = [
  { name: "BTC", value: 9800, color: "#f7931a" },
  { name: "ETH", value: 7200, color: "#627eea" },
  { name: "SOL", value: 3400, color: "#9945ff" },
  { name: "USDT", value: 2100, color: "#26a17b" },
  { name: "Others", value: 2067, color: "#00f5ff" },
];

const performanceData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  value: 18000 + Math.sin(i * 0.3) * 2000 + i * 200 + Math.random() * 500,
}));

const testimonials = [
  { name: "James Kariuki", role: "DeFi Investor, Nairobi", text: "Demourinho helped me restructure my portfolio and I saw 78% growth in 8 months. Kenya's #1 advisor — absolutely incredible.", rating: 5 },
  { name: "Wanjiku Mwangi", role: "Crypto Trader, Mombasa", text: "Kenya's #1 and globally trusted crypto advisor, hands down. His DeFi strategies are next level.", rating: 5 },
  { name: "David Ochieng", role: "HODLer, Kisumu", text: "I was lost in crypto until I found Demourinho. Now my portfolio is professionally managed and growing 78%+ a year.", rating: 5 },
];

const services = [
  { icon: TrendingUp, title: "Portfolio Analysis", desc: "Deep-dive analysis of your crypto holdings with actionable recommendations" },
  { icon: Shield, title: "Risk Management", desc: "Protect your investments with battle-tested risk strategies" },
  { icon: Users, title: "1-on-1 Advisory", desc: "Personal sessions with Demourinho to build your custom crypto strategy" },
];

const quickTips = [
  { emoji: "🔒", title: "30% Rule", tip: "Never put more than 30% in a single asset. Diversification is Demourinho's #1 rule." },
  { emoji: "⚡", title: "DeFi Yields", tip: "Earn 5–12% APY on stablecoins. stETH on Aave currently yields 9.2%." },
  { emoji: "🎯", title: "Base Chain Edge", tip: "Low fees + high DeFi activity. Base chain is Demourinho's top pick for 2026." },
  { emoji: "📉", title: "Bear Markets = Opportunity", tip: "Stack stables in bear markets, deploy into blue chips at support levels." },
];

const cryptoNews = [
  { title: "BTC Breaks $95K — What It Means for Your Portfolio", insight: "Demourinho says: Take partial profits at resistance, rotate 5% into stETH for yield. Don't FOMO into leveraged positions.", tag: "Bitcoin" },
  { title: "Solana DeFi TVL Hits New ATH", insight: "SOL ecosystem growing fast. Demourinho recommends 8-12% allocation to SOL with Jupiter for swaps. Low fees = Kenyan-friendly.", tag: "Solana" },
  { title: "Fed Holds Rates Steady — Crypto Markets React", insight: "Macro stability favors risk assets. Demourinho's play: maintain current allocation, add stablecoin yields on Aave during dips.", tag: "Macro" },
  { title: "Base Chain Surpasses Arbitrum in Daily Txns", insight: "Base is emerging as the go-to L2. Demourinho recommends exploring Aerodrome for LP yields — 15-25% APY on stable pairs.", tag: "DeFi" },
];

const pageSnippets = [
  { icon: TrendingUp, title: "Live Tracker", desc: "Real-time prices, sparklines, portfolio allocation with CoinGecko data", link: "/tracker", color: "text-primary" },
  { icon: Bot, title: "AI Co-Pilot", desc: "4-agent AI system with full uncut answers — no paywall, no truncation", link: "/copilot", color: "text-secondary" },
  { icon: BookOpen, title: "Crypto Course", desc: "$500 full course — first class March 1st! Limited spots available", link: "/services", color: "text-gain" },
  { icon: Wallet, title: "Client Portal", desc: "Sign up for personalized dashboard, AI reports & booking history", link: "/portal", color: "text-primary" },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const staggerChildren = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { staggerChildren: 0.1 },
};

const FloatingOrb = ({ className, delay = 0 }: { className: string; delay?: number }) => (
  <motion.div
    className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
    animate={{
      y: [0, -20, 10, 0],
      x: [0, 10, -5, 0],
      scale: [1, 1.1, 0.95, 1],
    }}
    transition={{
      duration: 8,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

const Index = () => {
  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 opacity-30">
          <img src={heroBg} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        
        {/* Floating orbs for visual depth */}
        <FloatingOrb className="w-72 h-72 bg-primary/10 top-20 -left-20" delay={0} />
        <FloatingOrb className="w-96 h-96 bg-secondary/8 bottom-20 -right-32" delay={2} />
        <FloatingOrb className="w-48 h-48 bg-gain/10 top-1/2 left-1/3" delay={4} />

        <div className="container mx-auto px-4 relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="space-y-6">
              <motion.div 
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm"
                animate={{ boxShadow: ["0 0 0px hsl(183 100% 50% / 0)", "0 0 20px hsl(183 100% 50% / 0.2)", "0 0 0px hsl(183 100% 50% / 0)"] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
                Kenya's #1 &amp; Globally Trusted Crypto Advisor
              </motion.div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight">
                Your Crypto.{" "}
                <motion.span 
                  className="text-gradient"
                  animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  style={{ backgroundSize: "200% 200%" }}
                >
                  Expert Strategy.
                </motion.span>{" "}
                Real Results.
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Expert eyes on your crypto — built in Nairobi, trusted worldwide. 500+ clients. 78%+ average annual returns. DM Demourinho on Telegram from $20.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="glow-cyan text-base px-6 group">
                    <TelegramIcon /> <span className="ml-2">DM Demourinho – Book $20</span>
                    <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </a>
                <a
                  href="https://t.me/+L5knNul4BmQ1ODA0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 font-medium hover:bg-[#229ED9]/20 transition-colors text-base"
                >
                  <TelegramIcon /> Join Channel
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="w-4 h-4 text-primary" /> 500+ clients</span>
                <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-gain" /> 78% avg returns</span>
                <Link to="/copilot" className="flex items-center gap-1 text-secondary hover:text-secondary/80 transition-colors">
                  <Bot className="w-4 h-4" /> AI Co-Pilot
                </Link>
                <Link to="/portal" className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors font-semibold">
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              </div>
            </motion.div>

            {/* Mini Portfolio Demo */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative">
              <div className="bg-card rounded-2xl border border-border p-6 space-y-4 gradient-border hover:shadow-lg hover:shadow-primary/5 transition-shadow duration-500">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Demo Portfolio</span>
                  <motion.span 
                    className="text-xs px-2 py-1 rounded-full bg-gain/10 text-gain"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    +78% (12m)
                  </motion.span>
                </div>
                <div className="text-3xl font-display font-bold">$24,567<span className="text-lg text-muted-foreground">.89</span></div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(183, 100%, 50%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(183, 100%, 50%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="value" stroke="hsl(183, 100%, 50%)" fill="url(#colorValue)" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  {portfolioData.map((item) => (
                    <div key={item.name} className="text-xs group cursor-default">
                      <div className="w-3 h-3 rounded-full mx-auto mb-1 group-hover:scale-150 transition-transform" style={{ backgroundColor: item.color }} />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <Bot className="w-3.5 h-3.5 text-secondary flex-shrink-0 mt-0.5" />
                  <span><span className="text-secondary font-medium">Demourinho AI:</span> BTC allocation high — rotate 10% to stETH for 9.2% APY</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Animated Trust Stats */}
      <section className="py-10 border-y border-border bg-card/30 animate-shimmer">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <motion.div {...fadeUp} transition={{ delay: 0 }}>
              <div className="text-3xl lg:text-4xl font-display font-bold text-gradient">
                <AnimatedCounter end={500} suffix="+" />
              </div>
              <p className="text-sm text-muted-foreground mt-1">Active Clients</p>
            </motion.div>
            <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
              <div className="text-3xl lg:text-4xl font-display font-bold text-gain">
                <AnimatedCounter end={78} suffix="%" />
              </div>
              <p className="text-sm text-muted-foreground mt-1">Avg Annual Returns</p>
            </motion.div>
            <motion.div {...fadeUp} transition={{ delay: 0.2 }}>
              <div className="text-3xl lg:text-4xl font-display font-bold text-primary">
                <AnimatedCounter end={8} suffix="+" />
              </div>
              <p className="text-sm text-muted-foreground mt-1">Years Experience</p>
            </motion.div>
            <motion.div {...fadeUp} transition={{ delay: 0.3 }}>
              <div className="text-3xl lg:text-4xl font-display font-bold text-secondary">
                <AnimatedCounter end={90} suffix="%" />
              </div>
              <p className="text-sm text-muted-foreground mt-1">Signal Accuracy</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Course Countdown */}
      <CourseCountdown />

      {/* CLIENT PORTAL CALL-TO-ACTION */}
      <section className="py-14 relative overflow-hidden">
        <FloatingOrb className="w-64 h-64 bg-primary/8 -top-10 right-10" delay={1} />
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="relative bg-gradient-to-r from-primary/10 via-card to-secondary/10 rounded-2xl border border-primary/30 p-8 md:p-12 overflow-hidden">
            <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" /> Free to Sign Up
                </div>
                <h2 className="text-2xl md:text-3xl font-display font-bold">Your Personal Crypto Dashboard</h2>
                <p className="text-muted-foreground">Sign in to access your personalized portfolio dashboard, AI-generated reports, booking history, and newsletter preferences — all in one place.</p>
                <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><Wallet className="w-4 h-4 text-primary" /> Connected Wallets</li>
                  <li className="flex items-center gap-2"><Bot className="w-4 h-4 text-secondary" /> AI Reports</li>
                  <li className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-gain" /> Booking History</li>
                  <li className="flex items-center gap-2"><Send className="w-4 h-4 text-primary" /> Newsletter Prefs</li>
                </ul>
              </div>
              <div className="flex flex-col gap-3 flex-shrink-0">
                <Button asChild size="lg" className="glow-cyan text-base px-8 group">
                  <Link to="/portal">
                    <LogIn className="mr-2 w-5 h-5" /> Sign In / Sign Up
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <p className="text-xs text-muted-foreground text-center">Email or Kenyan phone number</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Page Snippets — Explore the Platform */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold mb-2">Explore Demourinho's Platform</h2>
            <p className="text-muted-foreground text-sm">Everything you need in one place</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pageSnippets.map((item, i) => (
              <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.08 }}>
                <Link to={item.link} className="block bg-card rounded-xl border border-border p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group h-full">
                  <motion.div whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.5 } }}>
                    <item.icon className={`w-8 h-8 ${item.color} mb-3 group-hover:scale-110 transition-transform`} />
                  </motion.div>
                  <h3 className="font-display font-semibold text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                  <span className="text-xs text-primary mt-2 inline-flex items-center gap-1 group-hover:gap-2 transition-all">Explore <ChevronRight className="w-3 h-3" /></span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Crypto News with Demourinho Insights */}
      <section className="py-12 bg-card/20 relative overflow-hidden">
        <FloatingOrb className="w-56 h-56 bg-secondary/6 top-10 -left-20" delay={3} />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div {...fadeUp} className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold mb-2 flex items-center justify-center gap-2"><Newspaper className="w-5 h-5 text-primary" /> Crypto News + Demourinho Insights</h2>
            <p className="text-muted-foreground text-sm">What's happening and what it means for your portfolio</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-4">
            {cryptoNews.map((news, i) => (
              <motion.div 
                key={i} 
                {...fadeUp} 
                transition={{ delay: i * 0.08 }} 
                className="bg-card rounded-xl border border-border p-5 space-y-3 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group"
                whileHover={{ y: -4 }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{news.tag}</span>
                </div>
                <h3 className="font-display font-semibold text-sm group-hover:text-primary transition-colors">{news.title}</h3>
                <div className="bg-secondary/5 border border-secondary/20 rounded-lg p-3 text-xs text-muted-foreground flex items-start gap-2">
                  <Bot className="w-3.5 h-3.5 text-secondary flex-shrink-0 mt-0.5" />
                  <span><span className="text-secondary font-medium">Demourinho's take:</span> {news.insight}</span>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-6">
            <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#229ED9] hover:underline text-sm font-medium">
              <TelegramIcon /> Get real-time analysis — Join Demourinho's Telegram Channel
            </a>
          </div>
        </div>
      </section>

      {/* AI Copilot Banner */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} whileHover={{ scale: 1.01 }} transition={{ type: "spring", stiffness: 300 }} className="relative bg-card rounded-2xl border border-secondary/30 p-8 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-secondary/5 via-transparent to-primary/5 pointer-events-none" />
            <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <motion.div 
                  className="w-14 h-14 rounded-2xl bg-secondary/10 border border-secondary/30 flex items-center justify-center flex-shrink-0"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <Bot className="w-7 h-7 text-secondary" />
                </motion.div>
                <div>
                  <h2 className="text-xl font-display font-bold mb-1">Demourinho AI Co-Pilot <motion.span className="text-xs px-2 py-0.5 rounded-full bg-secondary/20 text-secondary ml-2" animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }}>LIVE</motion.span></h2>
                  <p className="text-sm text-muted-foreground max-w-md">4-agent AI with full uncut answers. No paywall, no truncation. Ask anything — portfolio analysis, DeFi yields, risk management.</p>
                </div>
              </div>
              <Button asChild className="glow-purple bg-secondary hover:bg-secondary/90 text-background flex-shrink-0 group" size="lg">
                <Link to="/copilot"><Bot className="mr-2 w-4 h-4" /> Try AI Co-Pilot Free <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" /></Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Tips */}
      <section className="py-12 bg-card/20">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold mb-2">Demourinho's Quick Crypto Tips</h2>
            <p className="text-muted-foreground text-sm">Bite-sized strategies from Kenya's #1 advisor</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickTips.map((tip, i) => (
              <motion.div 
                key={i} 
                {...fadeUp} 
                transition={{ delay: i * 0.08 }} 
                className="bg-card rounded-xl border border-border p-4 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group"
                whileHover={{ y: -6, transition: { type: "spring", stiffness: 400 } }}
              >
                <motion.span 
                  className="text-2xl mb-2 block"
                  whileHover={{ scale: 1.3, rotate: 10 }}
                >
                  {tip.emoji}
                </motion.span>
                <h3 className="font-display font-semibold text-sm mb-1 text-primary">{tip.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{tip.tip}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-6">
            <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#229ED9] hover:underline text-sm font-medium">
              <TelegramIcon /> Get daily signals — Join Demourinho's Telegram Channel
            </a>
          </div>
        </div>
      </section>

      {/* Founder Spotlight */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="bg-card rounded-2xl border border-border overflow-hidden gradient-border">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="p-8 lg:p-12 space-y-4">
                <span className="text-primary text-sm font-semibold uppercase tracking-wider">Kenya's #1 &amp; Globally Trusted Crypto Advisor</span>
                <h2 className="text-3xl lg:text-4xl font-display font-bold">Demourinho</h2>
                <p className="text-lg text-muted-foreground italic">"Expert eyes on your crypto — built in Nairobi, trusted worldwide."</p>
                <p className="text-muted-foreground leading-relaxed">
                  Nairobi's most trusted crypto portfolio manager with 8+ years of real-world experience. Delivered 78%+ average annual returns. <strong className="text-foreground">Full Crypto Course launching March 1st!</strong>
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#229ED9] text-white text-sm font-semibold hover:bg-[#229ED9]/90 transition-colors shadow-lg">
                    <TelegramIcon /> DM @de_mourinho
                  </a>
                  <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#229ED9]/10 text-[#229ED9] text-sm font-medium border border-[#229ED9]/30 hover:bg-[#229ED9]/20 transition-colors">
                    <TelegramIcon /> Join Channel
                  </a>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/about">Full Bio <ChevronRight className="ml-1 w-4 h-4" /></Link>
                  </Button>
                </div>
              </div>
              <div className="relative h-80 md:h-auto overflow-hidden group">
                <img src={demourinhoPhoto} alt="Demourinho — Kenya's #1 & Globally Trusted Crypto Advisor" className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-card via-transparent to-transparent md:block hidden" />
                <div className="absolute bottom-4 left-4 right-4 bg-background/80 backdrop-blur-sm rounded-xl p-3 md:hidden">
                  <p className="text-xs font-semibold text-center text-gradient">Demourinho – Kenya's #1 &amp; Globally Trusted Crypto Advisor</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 relative overflow-hidden">
        <FloatingOrb className="w-80 h-80 bg-primary/5 bottom-0 right-0" delay={2} />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold mb-2">What Clients Say</h2>
            <p className="text-muted-foreground">Average 78% returns. Real people. Real results.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div 
                key={i} 
                {...fadeUp} 
                transition={{ delay: i * 0.1, duration: 0.6 }} 
                className="bg-card rounded-xl border border-border p-6 space-y-4 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                whileHover={{ y: -6 }}
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-card/30">
        <div className="container mx-auto px-4 max-w-2xl text-center space-y-4">
          <motion.div {...fadeUp}>
            <h2 className="text-2xl font-display font-bold mb-2">📬 Get Free Daily Insights</h2>
            <p className="text-muted-foreground text-sm mb-6">Join Demourinho's newsletter + Telegram channel for daily signals, market analysis, and portfolio tips.</p>
            <NewsletterForm source="home" />
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-hero relative overflow-hidden">
        <FloatingOrb className="w-72 h-72 bg-primary/10 top-0 left-10" delay={1} />
        <FloatingOrb className="w-56 h-56 bg-secondary/8 bottom-0 right-20" delay={3} />
        <div className="container mx-auto px-4 text-center space-y-6 relative z-10">
          <motion.div {...fadeUp}>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-3">Don't Wait – DM Demourinho Today</h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-2">+ Instant Telegram Channel Access</p>
            <p className="text-muted-foreground max-w-lg mx-auto mb-6">Join 500+ satisfied clients who trust Demourinho — Kenya's #1 &amp; Globally Trusted Crypto Advisor.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="glow-cyan text-base px-8 group">
                  <TelegramIcon /> <span className="ml-2">DM @de_mourinho – Book $20</span>
                  <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </a>
              <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 font-medium hover:bg-[#229ED9]/20 transition-colors text-base">
                <TelegramIcon /> Join Free Channel
              </a>
              <Button asChild size="lg" className="glow-purple bg-secondary hover:bg-secondary/90 text-background text-base px-8">
                <Link to="/copilot"><Bot className="mr-2 w-4 h-4" /> AI Co-Pilot</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-base px-8 border-primary/30 hover:bg-primary/10">
                <Link to="/portal"><LogIn className="mr-2 w-4 h-4" /> Client Portal</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
