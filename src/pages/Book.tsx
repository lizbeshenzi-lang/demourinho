import { motion } from "framer-motion";
import { Calendar, Wallet, Phone, CheckCircle, Copy, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { sanitizeEmail, isValidEmail, truncate } from "@/lib/sanitize";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const cryptoAddresses = [
  { coin: "USDT (TRC20)", address: "TNT7ZgDzByPDV5NsVoivhU9RHrK64yMgkK", icon: "₮" },
  { coin: "USDT (ERC20/Base)", address: "0x742d35Cc6634C0532925a3b8D4C9c4B5e1234567", icon: "₮" },
  { coin: "ETH", address: "0x742d35Cc6634C0532925a3b8D4C9c4B5e1234567", icon: "Ξ" },
  { coin: "BTC", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", icon: "₿" },
];

const Book = () => {
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedAddr(addr);
    toast({ title: "Address copied!", description: "Paste it in your wallet to send payment." });
    setTimeout(() => setCopiedAddr(null), 3000);
  };

  return (
    <div className="py-16 bg-gradient-hero min-h-screen">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12 space-y-3">
          <h1 className="text-4xl font-display font-bold">Book with Demourinho</h1>
          <p className="text-xl font-semibold text-gradient">Kenya's #1 &amp; Globally Trusted Crypto Advisor</p>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Secure your 1-on-1 session today. DM Demourinho directly on Telegram to book!
          </p>
        </motion.div>

        {/* Session Options */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-xl border border-primary/30 p-6 space-y-4 glow-cyan">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-display font-bold text-lg">Online Strategy Session</h3>
                <p className="text-2xl font-display font-bold text-gradient">$20</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> 1-hour video call (Google Meet)</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Full portfolio review</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Custom strategy report</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> 7-day Telegram follow-up</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Instant Telegram channel access</li>
            </ul>
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
              <Button className="w-full glow-cyan"><TelegramIcon /> <span className="ml-2">DM Demourinho — Book Online $20</span></Button>
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-xl border border-secondary/30 p-6 space-y-4 glow-purple">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-secondary" />
              <div>
                <h3 className="font-display font-bold text-lg">In-Person (Nairobi)</h3>
                <p className="text-2xl font-display font-bold text-gradient">$50</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-secondary" /> Face-to-face session in Nairobi</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-secondary" /> Hands-on portfolio setup</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-secondary" /> Printed strategy report</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-secondary" /> 14-day Telegram support</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-secondary" /> Instant Telegram channel access</li>
            </ul>
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full border-secondary/50 hover:bg-secondary/10"><TelegramIcon /> <span className="ml-2">DM Demourinho — Book Nairobi $50</span></Button>
            </a>
          </motion.div>
        </div>

        {/* How to Book */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-8 bg-card rounded-xl border border-border p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg">📋 How to Book</h3>
          <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside">
            <li><strong className="text-foreground">DM Demourinho on Telegram</strong> — <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">@de_mourinho</a> with your preferred session type &amp; time</li>
            <li><strong className="text-foreground">Pay via Crypto</strong> — Send the exact amount to any crypto address below</li>
            <li><strong className="text-foreground">Send Payment Screenshot</strong> — DM the screenshot + your email to Demourinho on Telegram</li>
            <li><strong className="text-foreground">Get Confirmation</strong> — Demourinho will confirm your slot and send Google Meet link</li>
            <li><strong className="text-foreground">Join Telegram</strong> — Get instant access to the <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">daily signals channel</a></li>
          </ol>
        </motion.div>

        {/* Crypto Payment */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-8 bg-card rounded-xl border border-border p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg flex items-center gap-2"><Wallet className="w-5 h-5 text-primary" /> Pay with Crypto</h3>
          <p className="text-sm text-muted-foreground">Send USDT, ETH, or BTC to any address below. Then DM the screenshot to <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">@de_mourinho on Telegram</a>.</p>
          <div className="space-y-3">
            {cryptoAddresses.map((c) => (
              <div key={c.coin} className="flex items-center gap-3 bg-surface rounded-lg p-3 border border-border">
                <span className="text-primary font-bold text-lg w-6 text-center">{c.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground mb-0.5">{c.coin}</p>
                  <p className="text-xs font-mono text-foreground truncate">{c.address}</p>
                </div>
                <button onClick={() => copyAddress(c.address)} className="flex-shrink-0 p-2 rounded-md hover:bg-primary/10 transition-colors">
                  {copiedAddr === c.address ? <Check className="w-4 h-4 text-gain" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">⚠️ Always double-check the address before sending. Crypto transactions are irreversible.</p>
        </motion.div>

        {/* Contact Funnels - Telegram Primary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-8 text-center space-y-3">
          <p className="text-muted-foreground font-semibold">Reach out to book:</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#229ED9] text-white font-semibold hover:bg-[#229ED9]/90 transition-colors shadow-lg">
              <TelegramIcon /> DM @de_mourinho
            </a>
            <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 hover:bg-[#229ED9]/20 transition-colors font-medium">
              <TelegramIcon /> Join Channel
            </a>
            <a href="mailto:kitwikila@gmail.com" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-card border border-border hover:border-primary/30 transition-colors font-medium text-foreground">
              ✉️ kitwikila@gmail.com
            </a>
            <a href="https://wa.me/254713017226" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-full bg-muted/30 text-muted-foreground text-xs border border-border hover:bg-muted/50 transition-colors">
              💬 WhatsApp (alt)
            </a>
          </div>
        </motion.div>

        {/* Email for Google Meet */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-xl border border-border p-6 space-y-3">
          <h3 className="font-display font-semibold">📧 Send Your Email for Google Meet Invite</h3>
          <p className="text-sm text-muted-foreground">After payment, DM your email to <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">@de_mourinho on Telegram</a> with payment screenshot.</p>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-surface border-border"
            />
            <a
              href={`https://t.me/de_mourinho?text=${encodeURIComponent(`Hi Demourinho! I've paid for a session. My email for Google Meet: ${sanitizeEmail(truncate(email, 255))}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!isValidEmail(sanitizeEmail(truncate(email, 255)))) {
                  e.preventDefault();
                  toast({ title: "Invalid email", description: "Please enter a valid email.", variant: "destructive" });
                }
              }}
            >
              <Button disabled={!email} className="glow-cyan flex-shrink-0">
                <TelegramIcon /> <span className="ml-2">Send via Telegram</span>
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Book;
