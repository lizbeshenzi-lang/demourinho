import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet, FileText, Calendar, TrendingUp, Bot, LogOut, User,
  GraduationCap, CreditCard, CheckCircle, Clock, ChevronRight,
  Sparkles, ArrowUpRight, Shield, Bell, Activity, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import CryptoPayment from "./CryptoPayment";
import ProfileSettings from "./ProfileSettings";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const courseModules = [
  { number: 1, title: "Crypto Foundations", icon: "📦" },
  { number: 2, title: "Portfolio Construction", icon: "🏗️" },
  { number: 3, title: "DeFi Deep Dive", icon: "🌊" },
  { number: 4, title: "Technical Analysis", icon: "📊" },
  { number: 5, title: "Risk Management", icon: "🛡️" },
  { number: 6, title: "NFTs & Emerging Assets", icon: "🎨" },
  { number: 7, title: "Tax & Compliance", icon: "📋" },
  { number: 8, title: "Advanced Strategies", icon: "🚀" },
];

interface ClientDashboardProps {
  user: SupabaseUser;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }),
};

const ClientDashboard = ({ user }: ClientDashboardProps) => {
  const { toast } = useToast();
  const [profile, setProfile] = useState<{ full_name: string | null; phone: string | null } | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [courseProgress, setCourseProgress] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [profileRes, bookingsRes, reportsRes, paymentsRes, progressRes] = await Promise.all([
        supabase.from("profiles").select("full_name, phone").eq("user_id", user.id).single(),
        supabase.from("bookings").select("*").eq("user_id", user.id).order("booked_at", { ascending: false }),
        supabase.from("ai_reports").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("payments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("course_progress").select("*").eq("user_id", user.id).order("module_number"),
      ]);
      if (profileRes.data) setProfile(profileRes.data);
      if (bookingsRes.data) setBookings(bookingsRes.data);
      if (reportsRes.data) setReports(reportsRes.data);
      if (paymentsRes.data) setPayments(paymentsRes.data);
      if (progressRes.data) setCourseProgress(progressRes.data);
    };
    loadData();
  }, [user.id]);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out successfully" });
  };

  const completedModules = courseProgress.filter(p => p.completed).length;
  const coursePercent = Math.round((completedModules / 8) * 100);

  const totalSpent = useMemo(
    () => payments.filter(p => p.status === "confirmed").reduce((sum, p) => sum + Number(p.amount), 0),
    [payments]
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = profile?.full_name?.split(" ")[0] || user.email?.split("@")[0] || "there";

  // Recent activity feed
  const recentActivity = useMemo(() => {
    const items: { type: string; label: string; date: string; icon: typeof FileText }[] = [];
    reports.slice(0, 2).forEach(r => items.push({ type: "report", label: r.title, date: r.created_at, icon: FileText }));
    bookings.slice(0, 2).forEach(b => items.push({ type: "booking", label: `${b.session_type} session`, date: b.booked_at, icon: Calendar }));
    payments.slice(0, 2).forEach(p => items.push({ type: "payment", label: `$${p.amount} ${p.status}`, date: p.created_at, icon: CreditCard }));
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  }, [reports, bookings, payments]);

  const nextBooking = bookings.find(b => b.session_at && new Date(b.session_at) > new Date());

  return (
    <div className="space-y-6">
      {/* Hero Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex items-center justify-center shadow-lg shadow-primary/10">
              <User className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{greeting},</p>
              <h2 className="text-2xl font-display font-bold tracking-tight">{firstName} 👋</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="border-primary/30 text-primary hover:bg-primary/10">
              <Link to="/copilot"><Bot className="w-4 h-4 mr-1.5" /> AI Co-Pilot</Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut} className="text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Next booking banner */}
        {nextBooking && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="relative mt-5 rounded-xl bg-primary/5 border border-primary/20 p-3 flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bell className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Upcoming session</p>
              <p className="text-sm font-semibold truncate">
                {nextBooking.session_type} — {new Date(nextBooking.session_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <Zap className="w-4 h-4 text-primary animate-pulse flex-shrink-0" />
          </motion.div>
        )}
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: FileText, label: "AI Reports", value: reports.length, color: "text-primary", bg: "bg-primary/10" },
          { icon: Calendar, label: "Sessions", value: bookings.length, color: "text-secondary", bg: "bg-secondary/10" },
          { icon: GraduationCap, label: "Course", value: `${coursePercent}%`, color: "text-gain", bg: "bg-gain/10" },
          { icon: CreditCard, label: "Total Spent", value: `$${totalSpent}`, color: "text-primary", bg: "bg-primary/10" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="group relative overflow-hidden bg-card rounded-xl border border-border p-4 hover:border-primary/30 transition-all duration-300"
          >
            <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4.5 h-4.5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-display font-bold tracking-tight">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            <div className="absolute inset-0 bg-gradient-to-t from-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-card border border-border w-full grid grid-cols-6 h-11">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="reports" className="text-xs sm:text-sm">Reports</TabsTrigger>
          <TabsTrigger value="bookings" className="text-xs sm:text-sm">Sessions</TabsTrigger>
          <TabsTrigger value="course" className="text-xs sm:text-sm">Course</TabsTrigger>
          <TabsTrigger value="payments" className="text-xs sm:text-sm">Pay</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs sm:text-sm">Settings</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4">
          {/* Quick Actions */}
          <div className="grid sm:grid-cols-2 gap-3">
            <Link
              to="/tracker"
              className="group relative overflow-hidden bg-card rounded-xl border border-border p-5 hover:border-primary/40 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <Wallet className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold mb-1">Portfolio Tracker</h3>
                  <p className="text-sm text-muted-foreground">View live prices & connect wallet</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Link>
            <Link
              to="/copilot"
              className="group relative overflow-hidden bg-card rounded-xl border border-border p-5 hover:border-secondary/40 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center mb-3">
                    <Sparkles className="w-5 h-5 text-secondary" />
                  </div>
                  <h3 className="font-display font-semibold mb-1">AI Co-Pilot</h3>
                  <p className="text-sm text-muted-foreground">Get personalized crypto insights</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors" />
              </div>
            </Link>
          </div>

          {/* Activity Feed */}
          {recentActivity.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <h3 className="font-display font-semibold text-sm">Recent Activity</h3>
              </div>
              <div className="space-y-3">
                {recentActivity.map((item, i) => (
                  <motion.div
                    key={i}
                    custom={i}
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="flex items-center gap-3 text-sm"
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <p className="flex-1 truncate text-muted-foreground">{item.label}</p>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {new Date(item.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Course Progress Mini */}
          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-gain" />
                <h3 className="font-display font-semibold text-sm">Course Progress</h3>
              </div>
              <span className="text-xs font-bold text-gain">{coursePercent}%</span>
            </div>
            <Progress value={coursePercent} className="h-2" />
            <p className="text-xs text-muted-foreground">{completedModules} of 8 modules completed</p>
          </div>

          {/* Book Session CTA */}
          <div className="bg-gradient-to-r from-primary/10 via-card to-secondary/10 rounded-xl border border-primary/20 p-5 text-center space-y-3">
            <p className="font-display font-bold text-lg">📅 Book a Session with Demourinho</p>
            <p className="text-sm text-muted-foreground">1-on-1 crypto advisory starting from $20</p>
            <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
              <Button className="glow-cyan mt-1">
                <TelegramIcon />
                <span className="ml-2">Book via Telegram</span>
              </Button>
            </a>
          </div>
        </TabsContent>

        {/* AI Reports */}
        <TabsContent value="reports" className="space-y-3">
          {reports.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="font-display font-semibold">No AI reports yet</p>
                <p className="text-sm text-muted-foreground mt-1">Generate your first portfolio analysis with our AI Co-Pilot</p>
              </div>
              <Link to="/copilot">
                <Button className="glow-cyan"><Sparkles className="w-4 h-4 mr-2" />Generate Report</Button>
              </Link>
            </div>
          ) : (
            reports.map((report, i) => (
              <motion.div
                key={report.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="bg-card rounded-xl border border-border p-5 space-y-2 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-display font-semibold text-sm">{report.title}</h4>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {new Date(report.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-3 pl-10">{report.content}</p>
              </motion.div>
            ))
          )}
        </TabsContent>

        {/* Bookings */}
        <TabsContent value="bookings" className="space-y-3">
          {bookings.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto">
                <Calendar className="w-8 h-8 text-secondary" />
              </div>
              <div>
                <p className="font-display font-semibold">No sessions booked yet</p>
                <p className="text-sm text-muted-foreground mt-1">Schedule your first crypto advisory session</p>
              </div>
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer">
                <Button className="glow-cyan"><TelegramIcon /><span className="ml-2">Book via Telegram</span></Button>
              </a>
            </div>
          ) : (
            bookings.map((booking, i) => (
              <motion.div
                key={booking.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="bg-card rounded-xl border border-border p-4 flex items-center gap-4 hover:border-primary/30 transition-colors"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  booking.payment_status === "paid" ? "bg-gain/10" : "bg-primary/10"
                }`}>
                  {booking.payment_status === "paid" ? (
                    <CheckCircle className="w-5 h-5 text-gain" />
                  ) : (
                    <Clock className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm capitalize">{booking.session_type} session</h4>
                  <p className="text-xs text-muted-foreground">
                    {booking.session_at
                      ? new Date(booking.session_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                      : "Date TBD"}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold">${booking.session_price}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    booking.payment_status === "paid"
                      ? "bg-gain/10 text-gain"
                      : "bg-primary/10 text-primary"
                  }`}>
                    {booking.payment_status}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </TabsContent>

        {/* Course Progress */}
        <TabsContent value="course" className="space-y-3">
          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold">Crypto Mastery Course</h3>
              <span className="text-sm font-bold text-gain">{completedModules}/8</span>
            </div>
            <Progress value={coursePercent} className="h-2.5" />
            <p className="text-xs text-muted-foreground">
              {completedModules === 8
                ? "🎉 Congratulations! You've completed the course!"
                : `${8 - completedModules} modules remaining — keep going!`}
            </p>
          </div>

          <div className="space-y-2">
            {courseModules.map((module, i) => {
              const progress = courseProgress.find(p => p.module_number === module.number);
              const isCompleted = progress?.completed;
              return (
                <motion.div
                  key={module.number}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  className={`bg-card rounded-xl border p-4 flex items-center gap-3 transition-all ${
                    isCompleted ? "border-gain/30 bg-gain/[0.02]" : "border-border hover:border-muted-foreground/20"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold flex-shrink-0 ${
                    isCompleted ? "bg-gain/10" : "bg-muted"
                  }`}>
                    {isCompleted ? <CheckCircle className="w-5 h-5 text-gain" /> : <span>{module.icon}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">
                      <span className="text-muted-foreground mr-1.5">#{module.number}</span>
                      {module.title}
                    </h4>
                    {isCompleted && progress?.completed_at && (
                      <p className="text-xs text-gain mt-0.5">
                        Completed {new Date(progress.completed_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </p>
                    )}
                  </div>
                  {!isCompleted && <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-4">
          <CryptoPayment userId={user.id} />
          {payments.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Payment History
              </h3>
              {payments.map((payment, i) => (
                <motion.div
                  key={payment.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  className="bg-card rounded-xl border border-border p-4 flex items-center gap-4 hover:border-primary/30 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    payment.status === "confirmed" ? "bg-gain/10" : "bg-primary/10"
                  }`}>
                    {payment.status === "confirmed" ? (
                      <CheckCircle className="w-5 h-5 text-gain" />
                    ) : (
                      <Clock className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{payment.description || payment.service_type || "Payment"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(payment.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                    {payment.tx_hash && (
                      <p className="text-xs text-primary font-mono truncate max-w-[200px] mt-0.5">
                        Tx: {payment.tx_hash.slice(0, 10)}…{payment.tx_hash.slice(-6)}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm">${payment.amount}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      payment.status === "confirmed"
                        ? "bg-gain/10 text-gain"
                        : payment.status === "pending"
                        ? "bg-primary/10 text-primary"
                        : "bg-destructive/10 text-destructive"
                    }`}>
                      {payment.status}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <ProfileSettings user={user} onProfileUpdate={() => {
            supabase.from("profiles").select("full_name, phone").eq("user_id", user.id).single().then(({ data }) => {
              if (data) setProfile(data);
            });
          }} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientDashboard;
