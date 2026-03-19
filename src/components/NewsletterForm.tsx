import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useRateLimit } from "@/hooks/use-rate-limit";
import { Mail, Check, AlertTriangle } from "lucide-react";
import { sanitizeEmail, sanitizePhone, isValidEmail, isValidPhone, truncate } from "@/lib/sanitize";

// Telegram SVG icon
const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

interface Props {
  source?: string;
  compact?: boolean;
}

const NewsletterForm = ({ source = "footer", compact = false }: Props) => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  
  // Rate limit: 3 attempts per 2 minutes, 60s cooldown
  const rateLimit = useRateLimit({ maxAttempts: 3, windowMs: 120000, cooldownMs: 60000 });

  // Countdown timer for rate limit
  useEffect(() => {
    if (!rateLimit.isLimited) return;
    const interval = setInterval(() => {
      const now = Date.now();
      if (rateLimit.cooldownEndsAt && now >= rateLimit.cooldownEndsAt) {
        rateLimit.reset();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimit.isLimited, rateLimit.cooldownEndsAt, rateLimit.reset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check rate limit before proceeding
    if (!rateLimit.checkLimit()) {
      toast({
        title: "Too many attempts",
        description: `Please wait ${rateLimit.secondsUntilReset}s before trying again.`,
        variant: "destructive",
      });
      return;
    }

    const cleanEmail = sanitizeEmail(truncate(email, 255));
    const cleanPhone = sanitizePhone(truncate(phone, 20));

    if (!isValidEmail(cleanEmail)) {
      rateLimit.recordAttempt();
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    if (cleanPhone && !isValidPhone(cleanPhone)) {
      rateLimit.recordAttempt();
      toast({ title: "Invalid phone", description: "Please enter a valid phone number.", variant: "destructive" });
      return;
    }

    rateLimit.recordAttempt();
    setLoading(true);
    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ action: "subscribe", email: cleanEmail, phone: cleanPhone, source }),
      });
      const result = await resp.json();

      if (!resp.ok) {
        throw new Error(result.error || "Subscription failed");
      }

      if (result.status === "already_subscribed") {
        toast({ title: "Already subscribed!", description: "You're already on Demourinho's list." });
        setDone(true);
      } else {
        setDone(true);
        toast({ title: "🎉 Subscribed!", description: "Welcome to Demourinho's daily insights list." });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <div className="w-12 h-12 rounded-full bg-gain/10 border border-gain/30 flex items-center justify-center">
          <Check className="w-6 h-6 text-gain" />
        </div>
        <p className="font-semibold text-foreground">You're subscribed!</p>
        <p className="text-sm text-muted-foreground">Check your inbox for Demourinho's insights.</p>
        <a
          href="https://t.me/+L5knNul4BmQ1ODA0"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/30 text-sm font-medium hover:bg-[#229ED9]/20 transition-colors"
        >
          <TelegramIcon /> Join Telegram Channel
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-2" : "space-y-3"}>
      {rateLimit.isLimited && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Too many attempts. Please wait {rateLimit.secondsUntilReset}s</span>
        </div>
      )}
      <div className={compact ? "flex gap-2" : "space-y-2"}>
        <Input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={rateLimit.isLimited}
          className="bg-surface border-border"
        />
        {!compact && (
          <Input
            type="tel"
            placeholder="+254 7XX XXX XXX (optional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={rateLimit.isLimited}
            className="bg-surface border-border"
          />
        )}
        <Button type="submit" disabled={loading || !email.trim() || rateLimit.isLimited} className="glow-cyan flex-shrink-0">
          <Mail className="mr-2 w-4 h-4" />
          {loading ? "Subscribing..." : "Subscribe Free"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground flex items-center gap-1">
        <TelegramIcon />
        <span>Also join Demourinho's <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">Telegram channel</a> for daily signals & community</span>
      </p>
    </form>
  );
};

export default NewsletterForm;
