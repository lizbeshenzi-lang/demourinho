import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Wallet, FileText, Calendar, Eye, EyeOff, LogOut, Loader2, CheckCircle, Bot, GraduationCap, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ClientDashboard from "@/components/dashboard/ClientDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

type AuthMode = "login" | "signup" | "reset";

const AuthForm = ({ onAuth }: { onAuth: () => void }) => {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [newsletter, setNewsletter] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/portal",
        });
        if (error) throw error;
        setResetSent(true);
        toast({ title: "Reset email sent!", description: "Check your inbox for a password reset link." });
      } else if (mode === "signup") {
        let normalizedPhone = phone.trim();
        if (normalizedPhone && !normalizedPhone.startsWith("+")) {
          normalizedPhone = "+254" + normalizedPhone.replace(/^0/, "");
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone: normalizedPhone, newsletter_subscribed: newsletter },
            emailRedirectTo: window.location.origin + "/portal",
          },
        });
        if (error) throw error;
        if (newsletter) {
          await supabase.from("subscribers").insert({
            email: email.toLowerCase(),
            phone: normalizedPhone || null,
            source: "portal_signup",
          }).then(() => {});
        }
        toast({ title: "Account created! 🎉", description: "Check your email to verify your account, then sign in." });
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuth();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (resetSent) {
    return (
      <div className="text-center space-y-4 p-6">
        <CheckCircle className="w-12 h-12 text-gain mx-auto" />
        <h3 className="font-display font-bold text-lg">Reset Email Sent!</h3>
        <p className="text-sm text-muted-foreground">Check your inbox for a password reset link.</p>
        <Button variant="outline" onClick={() => { setResetSent(false); setMode("login"); }}>Back to Login</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === "signup" && (
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block font-medium">Full Name</label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" required className="bg-surface border-border h-11" />
        </div>
      )}

      <div>
        <label className="text-sm text-muted-foreground mb-1.5 block font-medium">Email</label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required className="bg-surface border-border h-11" />
      </div>

      {mode !== "reset" && (
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block font-medium">Password</label>
          <div className="relative">
            <Input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="bg-surface border-border pr-10 h-11"
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {mode === "signup" && (
        <>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block font-medium">Phone (optional)</label>
            <div className="flex gap-2">
              <span className="flex items-center px-3 bg-surface border border-border rounded-md text-sm text-muted-foreground h-11">+254</span>
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="713 017 226" className="bg-surface border-border h-11" />
            </div>
          </div>
          <label className="flex items-start gap-2.5 cursor-pointer group">
            <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="mt-0.5 accent-primary w-4 h-4" />
            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
              Subscribe to free daily insights &amp; newsletter from Demourinho
              <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] ml-1 hover:underline">+ Telegram channel</a>
            </span>
          </label>
        </>
      )}

      <Button type="submit" disabled={loading} className="w-full glow-cyan h-11 text-sm font-semibold">
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        {mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"}
      </Button>

      <div className="text-center space-y-2 text-xs text-muted-foreground pt-1">
        {mode === "login" && (
          <>
            <button type="button" onClick={() => setMode("signup")} className="text-primary hover:underline block w-full font-medium">
              Don't have an account? Sign up free
            </button>
            <button type="button" onClick={() => setMode("reset")} className="hover:underline hover:text-foreground transition-colors">
              Forgot password?
            </button>
          </>
        )}
        {mode === "signup" && (
          <button type="button" onClick={() => setMode("login")} className="text-primary hover:underline font-medium">
            Already have an account? Sign in
          </button>
        )}
        {mode === "reset" && (
          <button type="button" onClick={() => setMode("login")} className="text-primary hover:underline font-medium">
            Back to login
          </button>
        )}
      </div>
    </form>
  );
};

const Portal = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const { data } = await supabase.from("user_roles").select("role").eq("user_id", currentUser.id).eq("role", "admin");
        setIsAdmin(!!(data && data.length > 0));
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const { data } = await supabase.from("user_roles").select("role").eq("user_id", currentUser.id).eq("role", "admin");
        setIsAdmin(!!(data && data.length > 0));
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading portal…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 bg-gradient-hero min-h-screen">
      <div className={`container mx-auto px-4 ${user ? "max-w-5xl" : "max-w-md"}`}>
        {user ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold">
                {isAdmin ? "Admin Dashboard" : "Client Portal"}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isAdmin ? "Manage clients, revenue, content & wallet" : "Your crypto advisory hub"}
              </p>
            </div>
            {isAdmin ? <AdminDashboard user={user} /> : <ClientDashboard user={user} />}
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex items-center justify-center mx-auto shadow-lg shadow-primary/10"
              >
                <Shield className="w-10 h-10 text-primary" />
              </motion.div>
              <div>
                <h1 className="text-3xl font-display font-bold tracking-tight">Client Portal</h1>
                <p className="text-muted-foreground mt-1.5 text-sm">
                  Access your dashboard, AI reports, and session history
                </p>
              </div>
            </div>

            {/* Auth Card */}
            <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-xl shadow-background/50">
              <AuthForm onAuth={() => {}} />
            </div>

            {/* Features */}
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground text-center font-medium uppercase tracking-wider">What's Inside</p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { icon: Wallet, label: "Crypto Payments", desc: "Pay with ETH & tokens" },
                  { icon: Sparkles, label: "AI Reports", desc: "Portfolio insights" },
                  { icon: Calendar, label: "Session History", desc: "Track all bookings" },
                  { icon: GraduationCap, label: "Course Progress", desc: "8-module mastery" },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    className="bg-card rounded-xl border border-border p-3.5 space-y-1 hover:border-primary/30 transition-colors"
                  >
                    <item.icon className="w-4 h-4 text-primary" />
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Not a client yet?{" "}
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline font-medium">
                DM Demourinho on Telegram
              </a>
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Portal;
