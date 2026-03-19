import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Users, DollarSign, TrendingUp, Calendar, FileText, Wallet, Copy, CheckCircle, LogOut, Shield, BookOpen, BarChart3, MessageSquare, PieChart, GraduationCap, Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAccount } from "wagmi";
import WalletConnectButton from "@/components/WalletConnectButton";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import RevenueAnalytics from "./RevenueAnalytics";
import AdminSearchFilter from "./AdminSearchFilter";

const DEFAULT_USDT_WALLET = "TG8HgvNsxCAKFoU6FUvFCcEMK5Uw7YWpKU";
const DEFAULT_ETH_WALLET = "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18";

interface AdminDashboardProps {
  user: SupabaseUser;
}

const AdminDashboard = ({ user }: AdminDashboardProps) => {
  const { toast } = useToast();
  const { address, isConnected } = useAccount();
  const [clients, setClients] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  // Wallet config
  const [usdtWallet, setUsdtWallet] = useState(DEFAULT_USDT_WALLET);
  const [ethWallet, setEthWallet] = useState(DEFAULT_ETH_WALLET);

  // Course management
  const [courses, setCourses] = useState([
    { number: 1, title: "Crypto Foundations", icon: "📦" },
    { number: 2, title: "Portfolio Construction", icon: "🏗️" },
    { number: 3, title: "DeFi Deep Dive", icon: "🌊" },
    { number: 4, title: "Technical Analysis", icon: "📊" },
    { number: 5, title: "Risk Management", icon: "🛡️" },
    { number: 6, title: "NFTs & Emerging Assets", icon: "🎨" },
    { number: 7, title: "Tax & Compliance", icon: "📋" },
    { number: 8, title: "Advanced Strategies", icon: "🚀" },
  ]);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleIcon, setNewModuleIcon] = useState("📚");

  // Search & filter state
  const [clientSearch, setClientSearch] = useState("");
  const [clientNewsletterFilter, setClientNewsletterFilter] = useState("all");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingTypeFilter, setBookingTypeFilter] = useState("all");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [paymentCryptoFilter, setPaymentCryptoFilter] = useState("all");

  useEffect(() => {
    const loadAdminData = async () => {
      const [clientsRes, bookingsRes, paymentsRes, subsRes, reportsRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("bookings").select("*").order("booked_at", { ascending: false }),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
        supabase.from("subscribers").select("*").order("subscribed_at", { ascending: false }),
        supabase.from("ai_reports").select("*").order("created_at", { ascending: false }).limit(20),
      ]);
      if (clientsRes.data) setClients(clientsRes.data);
      if (bookingsRes.data) setBookings(bookingsRes.data);
      if (paymentsRes.data) setPayments(paymentsRes.data);
      if (subsRes.data) setSubscribers(subsRes.data);
      if (reportsRes.data) setReports(reportsRes.data);
    };
    loadAdminData();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out" });
  };

  const totalRevenue = payments.filter(p => p.status === 'confirmed').reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingRevenue = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0);

  const filteredClients = useMemo(() => {
    const q = clientSearch.toLowerCase();
    return clients.filter((c) => {
      const matchesSearch = !q || (c.full_name || "").toLowerCase().includes(q) || (c.phone || "").toLowerCase().includes(q);
      const matchesNewsletter = clientNewsletterFilter === "all" ||
        (clientNewsletterFilter === "yes" && c.newsletter_subscribed) ||
        (clientNewsletterFilter === "no" && !c.newsletter_subscribed);
      return matchesSearch && matchesNewsletter;
    });
  }, [clients, clientSearch, clientNewsletterFilter]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch = !q || b.name.toLowerCase().includes(q) || b.email.toLowerCase().includes(q);
      const matchesStatus = bookingStatusFilter === "all" || b.payment_status === bookingStatusFilter;
      const matchesType = bookingTypeFilter === "all" || b.session_type === bookingTypeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [bookings, bookingSearch, bookingStatusFilter, bookingTypeFilter]);

  const filteredPayments = useMemo(() => {
    const q = paymentSearch.toLowerCase();
    return payments.filter((p) => {
      const matchesSearch = !q || (p.description || "").toLowerCase().includes(q) || (p.service_type || "").toLowerCase().includes(q) || (p.tx_hash || "").toLowerCase().includes(q);
      const matchesStatus = paymentStatusFilter === "all" || p.status === paymentStatusFilter;
      const matchesCrypto = paymentCryptoFilter === "all" || p.crypto_currency === paymentCryptoFilter;
      return matchesSearch && matchesStatus && matchesCrypto;
    });
  }, [payments, paymentSearch, paymentStatusFilter, paymentCryptoFilter]);

  const paidBookings = bookings.filter(b => b.payment_status === 'paid').length;

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Address copied!" });
  };

  const updatePaymentStatus = async (paymentId: string, status: string) => {
    const { error } = await supabase.from("payments").update({ status }).eq("id", paymentId);
    if (!error) {
      setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status } : p));
      toast({ title: `Payment ${status}` });
    }
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ payment_status: status }).eq("id", bookingId);
    if (!error) {
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, payment_status: status } : b));
      toast({ title: `Booking ${status}` });
    }
  };

  const addCourseModule = () => {
    if (!newModuleTitle.trim()) return;
    const nextNumber = courses.length + 1;
    setCourses(prev => [...prev, { number: nextNumber, title: newModuleTitle.trim(), icon: newModuleIcon }]);
    setNewModuleTitle("");
    setNewModuleIcon("📚");
    toast({ title: "Module added!", description: `Module #${nextNumber}: ${newModuleTitle.trim()}` });
  };

  const removeCourseModule = (number: number) => {
    setCourses(prev => prev.filter(c => c.number !== number).map((c, i) => ({ ...c, number: i + 1 })));
    toast({ title: "Module removed" });
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="flex items-center justify-between bg-card rounded-xl border border-primary/30 p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-loss/10 border border-loss/30 flex items-center justify-center">
            <Shield className="w-5 h-5 text-loss" />
          </div>
          <div>
            <p className="font-display font-bold">Admin Dashboard</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="w-4 h-4 mr-1" /> Sign Out</Button>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <DollarSign className="w-5 h-5 text-gain mx-auto mb-2" />
          <p className="text-xl font-display font-bold text-gain">${totalRevenue}</p>
          <p className="text-xs text-muted-foreground">Total Revenue</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <Users className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-xl font-display font-bold">{clients.length}</p>
          <p className="text-xs text-muted-foreground">Total Clients</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <Calendar className="w-5 h-5 text-secondary mx-auto mb-2" />
          <p className="text-xl font-display font-bold">{bookings.length}</p>
          <p className="text-xs text-muted-foreground">Total Bookings</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <MessageSquare className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-xl font-display font-bold">{subscribers.length}</p>
          <p className="text-xs text-muted-foreground">Subscribers</p>
        </div>
      </div>

      {/* Admin Tabs */}
      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList className="bg-card border border-border w-full grid grid-cols-7">
          <TabsTrigger value="analytics"><PieChart className="w-3 h-3 mr-1 hidden sm:inline" />Analytics</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
        </TabsList>

        {/* Analytics */}
        <TabsContent value="analytics">
          <RevenueAnalytics payments={payments} />
        </TabsContent>

        {/* Clients */}
        <TabsContent value="clients" className="space-y-3">
          <h3 className="font-display font-semibold">All Clients ({clients.length})</h3>
          <AdminSearchFilter
            searchPlaceholder="Search by name or phone..."
            searchValue={clientSearch}
            onSearchChange={setClientSearch}
            filters={[{
              label: "Newsletter",
              options: [{ label: "Subscribed", value: "yes" }, { label: "Not Subscribed", value: "no" }],
              value: clientNewsletterFilter,
              onChange: setClientNewsletterFilter,
            }]}
            resultCount={filteredClients.length}
            totalCount={clients.length}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Phone</th>
                  <th className="pb-2 font-medium">Newsletter</th>
                  <th className="pb-2 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="border-b border-border/50">
                    <td className="py-2 font-semibold">{client.full_name || "—"}</td>
                    <td className="py-2 text-muted-foreground">{client.phone || "—"}</td>
                    <td className="py-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${client.newsletter_subscribed ? 'bg-gain/10 text-gain' : 'bg-muted text-muted-foreground'}`}>
                        {client.newsletter_subscribed ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="py-2 text-muted-foreground text-xs">{new Date(client.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {filteredClients.length === 0 && (
                  <tr><td colSpan={4} className="py-6 text-center text-muted-foreground text-sm">No clients match your search</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Bookings */}
        <TabsContent value="bookings" className="space-y-3">
          <h3 className="font-display font-semibold">All Bookings ({bookings.length})</h3>
          <AdminSearchFilter
            searchPlaceholder="Search by name or email..."
            searchValue={bookingSearch}
            onSearchChange={setBookingSearch}
            filters={[
              { label: "Status", options: [{ label: "Pending", value: "pending" }, { label: "Paid", value: "paid" }, { label: "Confirmed", value: "confirmed" }, { label: "Cancelled", value: "cancelled" }], value: bookingStatusFilter, onChange: setBookingStatusFilter },
              { label: "Type", options: [{ label: "Online", value: "online" }, { label: "In-person", value: "in-person" }], value: bookingTypeFilter, onChange: setBookingTypeFilter },
            ]}
            resultCount={filteredBookings.length}
            totalCount={bookings.length}
          />
          {filteredBookings.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No bookings match your filters</p>
          ) : (
            filteredBookings.map((booking) => (
              <div key={booking.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{booking.name} — {booking.session_type}</p>
                  <p className="text-xs text-muted-foreground">{booking.email} • {booking.session_at ? new Date(booking.session_at).toLocaleString() : "TBD"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">${booking.session_price}</span>
                  <select
                    value={booking.payment_status}
                    onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                    className="text-xs bg-muted border border-border rounded px-2 py-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold">All Payments ({payments.length})</h3>
            <div className="text-sm">
              <span className="text-gain font-bold">${totalRevenue} confirmed</span>
              {pendingRevenue > 0 && <span className="text-primary ml-2">${pendingRevenue} pending</span>}
            </div>
          </div>
          <AdminSearchFilter
            searchPlaceholder="Search by description, service, or tx hash..."
            searchValue={paymentSearch}
            onSearchChange={setPaymentSearch}
            filters={[
              { label: "Status", options: [{ label: "Pending", value: "pending" }, { label: "Confirmed", value: "confirmed" }, { label: "Failed", value: "failed" }], value: paymentStatusFilter, onChange: setPaymentStatusFilter },
              { label: "Crypto", options: [{ label: "ETH", value: "ETH" }, { label: "USDT", value: "USDT" }, { label: "BTC", value: "BTC" }], value: paymentCryptoFilter, onChange: setPaymentCryptoFilter },
            ]}
            resultCount={filteredPayments.length}
            totalCount={payments.length}
          />
          {filteredPayments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No payments match your filters</p>
          ) : (
            filteredPayments.map((payment) => (
              <div key={payment.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{payment.description || payment.service_type}</p>
                    <p className="text-xs text-muted-foreground">{new Date(payment.created_at).toLocaleString()}</p>
                  </div>
                  <p className="font-bold text-gradient">${payment.amount}</p>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="text-muted-foreground">
                    {payment.tx_hash && <span className="font-mono">Tx: {payment.tx_hash.slice(0, 14)}...</span>}
                    {payment.wallet_from && <span className="ml-2">From: {payment.wallet_from.slice(0, 8)}...</span>}
                  </div>
                  <select
                    value={payment.status}
                    onChange={(e) => updatePaymentStatus(payment.id, e.target.value)}
                    className="bg-muted border border-border rounded px-2 py-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        {/* Courses */}
        <TabsContent value="courses" className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h3 className="font-display font-semibold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-gain" /> Manage Course Modules
            </h3>
            <p className="text-sm text-muted-foreground">Add, remove, or reorder course modules. Changes apply to all clients.</p>
            
            {/* Existing modules */}
            <div className="space-y-2">
              {courses.map((module) => (
                <div key={module.number} className="flex items-center gap-3 bg-muted rounded-lg p-3">
                  <span className="text-lg">{module.icon}</span>
                  <span className="text-sm font-semibold flex-1">#{module.number} — {module.title}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCourseModule(module.number)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add new module */}
            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-sm font-semibold">Add New Module</p>
              <div className="flex gap-2">
                <Input
                  value={newModuleIcon}
                  onChange={(e) => setNewModuleIcon(e.target.value)}
                  placeholder="📚"
                  className="w-16 bg-surface border-border text-center"
                  maxLength={2}
                />
                <Input
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                  placeholder="Module title..."
                  className="flex-1 bg-surface border-border"
                />
                <Button onClick={addCourseModule} disabled={!newModuleTitle.trim()} className="glow-cyan">
                  <Plus className="w-4 h-4 mr-1" /> Add
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Content */}
        <TabsContent value="content" className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <h3 className="font-display font-semibold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Platform Stats</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gradient">{reports.length}</p>
                <p className="text-xs text-muted-foreground">AI Reports Generated</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gain">{paidBookings}</p>
                <p className="text-xs text-muted-foreground">Paid Sessions</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-secondary">{subscribers.filter(s => s.active).length}</p>
                <p className="text-xs text-muted-foreground">Active Subscribers</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <h3 className="font-display font-semibold flex items-center gap-2"><BookOpen className="w-4 h-4 text-gain" /> Course Enrollments</h3>
            <p className="text-sm text-muted-foreground">Course progress tracking is live. Enrolled students can track their module completion in the Client Portal.</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <h3 className="font-display font-semibold">Recent AI Reports</h3>
            {reports.slice(0, 5).map((report) => (
              <div key={report.id} className="border-b border-border/50 pb-2 last:border-0">
                <p className="text-sm font-semibold">{report.title}</p>
                <p className="text-xs text-muted-foreground">{new Date(report.created_at).toLocaleDateString()} • User: {report.user_id.slice(0, 8)}...</p>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Wallet */}
        <TabsContent value="wallet" className="space-y-4">
          {/* USDT TRC20 - Primary */}
          <div className="bg-card rounded-xl border border-[#26a17b]/30 p-5 space-y-4">
            <h3 className="font-display font-semibold flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#26a17b]/10 text-[#26a17b] font-bold">⭐ PRIMARY</span>
              USDT TRC20 Receiving Wallet
            </h3>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">USDT (TRC20) Address</label>
              <div className="flex items-center gap-2">
                <Input
                  value={usdtWallet}
                  onChange={(e) => setUsdtWallet(e.target.value)}
                  className="flex-1 bg-surface border-border font-mono text-xs"
                />
                <Button variant="ghost" size="sm" onClick={() => copyAddress(usdtWallet)}>
                  {copied ? <CheckCircle className="w-4 h-4 text-gain" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* ETH Wallet */}
          <div className="bg-card rounded-xl border border-primary/30 p-5 space-y-4">
            <h3 className="font-display font-semibold flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" /> ETH/ERC-20 Receiving Wallet
            </h3>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">ETH Address</label>
              <div className="flex items-center gap-2">
                <Input
                  value={ethWallet}
                  onChange={(e) => setEthWallet(e.target.value)}
                  className="flex-1 bg-surface border-border font-mono text-xs"
                />
                <Button variant="ghost" size="sm" onClick={() => copyAddress(ethWallet)}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <h3 className="font-display font-semibold">Connect Your Wallet</h3>
            <p className="text-sm text-muted-foreground">Connect to view your on-chain balance and verify incoming payments.</p>
            <WalletConnectButton />
            {isConnected && address && (
              <div className="bg-gain/5 border border-gain/20 rounded-lg p-3 mt-3">
                <p className="text-xs text-gain font-semibold">Connected: {address.slice(0, 6)}...{address.slice(-4)}</p>
              </div>
            )}
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-3">
            <h3 className="font-display font-semibold">Recent Incoming Payments</h3>
            {payments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payments recorded yet</p>
            ) : (
              payments.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-semibold">{p.description || "Payment"}</p>
                    {p.tx_hash && (
                      <a
                        href={`https://etherscan.io/tx/${p.tx_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline font-mono"
                      >
                        {p.tx_hash.slice(0, 14)}...
                      </a>
                    )}
                  </div>
                  <span className="font-bold text-gain">${p.amount}</span>
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
