import { useMemo, useCallback } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { TrendingUp, DollarSign, BarChart3, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Payment {
  id: string;
  amount: number;
  status: string;
  service_type: string | null;
  crypto_currency: string | null;
  created_at: string;
  description: string | null;
}

interface RevenueAnalyticsProps {
  payments: Payment[];
}

const CHART_COLORS = [
  "hsl(183, 100%, 50%)",  // primary/cyan
  "hsl(271, 91%, 65%)",   // secondary/purple
  "hsl(149, 100%, 57%)",  // gain/green
  "hsl(45, 100%, 60%)",   // gold
  "hsl(0, 100%, 65%)",    // loss/red
];

const RevenueAnalytics = ({ payments }: RevenueAnalyticsProps) => {
  const { toast } = useToast();

  // Monthly revenue trend
  const monthlyData = useMemo(() => {
    const map = new Map<string, { month: string; confirmed: number; pending: number; total: number }>();
    
    payments.forEach((p) => {
      const date = new Date(p.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      
      if (!map.has(key)) {
        map.set(key, { month: label, confirmed: 0, pending: 0, total: 0 });
      }
      const entry = map.get(key)!;
      const amount = Number(p.amount);
      entry.total += amount;
      if (p.status === "confirmed") entry.confirmed += amount;
      else if (p.status === "pending") entry.pending += amount;
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  }, [payments]);

  // Revenue by service type
  const serviceData = useMemo(() => {
    const map = new Map<string, number>();
    payments
      .filter((p) => p.status === "confirmed")
      .forEach((p) => {
        const type = p.service_type || "Other";
        map.set(type, (map.get(type) || 0) + Number(p.amount));
      });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name: formatServiceName(name), value }))
      .sort((a, b) => b.value - a.value);
  }, [payments]);

  // Revenue by crypto currency
  const cryptoData = useMemo(() => {
    const map = new Map<string, number>();
    payments.forEach((p) => {
      const currency = p.crypto_currency || "Unknown";
      map.set(currency, (map.get(currency) || 0) + Number(p.amount));
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [payments]);

  const totalConfirmed = payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + Number(p.amount), 0);
  const totalPending = payments.filter((p) => p.status === "pending").reduce((s, p) => s + Number(p.amount), 0);
  const avgTransaction = payments.length > 0 ? Math.round(totalConfirmed / Math.max(payments.filter(p => p.status === "confirmed").length, 1)) : 0;

  const exportCSV = useCallback(() => {
    const headers = ["Date", "Description", "Service Type", "Amount ($)", "Status", "Crypto", "Tx Hash", "Wallet From"];
    const rows = payments.map((p) => [
      new Date(p.created_at).toLocaleDateString(),
      p.description || "",
      p.service_type || "",
      p.amount,
      p.status,
      p.crypto_currency || "",
      (p as any).tx_hash || "",
      (p as any).wallet_from || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `revenue-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV exported", description: `${payments.length} records downloaded` });
  }, [payments, toast]);

  const exportPDF = useCallback(() => {
    const win = window.open("", "_blank");
    if (!win) return;

    const summaryHTML = `
      <div style="display:flex;gap:32px;margin-bottom:24px;">
        <div><strong>Confirmed:</strong> $${totalConfirmed}</div>
        <div><strong>Pending:</strong> $${totalPending}</div>
        <div><strong>Avg Transaction:</strong> $${avgTransaction}</div>
        <div><strong>Total Payments:</strong> ${payments.length}</div>
      </div>
    `;

    const tableRows = payments
      .map(
        (p) => `<tr>
          <td>${new Date(p.created_at).toLocaleDateString()}</td>
          <td>${p.description || p.service_type || "—"}</td>
          <td>$${p.amount}</td>
          <td>${p.status}</td>
          <td>${p.crypto_currency || "—"}</td>
        </tr>`
      )
      .join("");

    win.document.write(`
      <html><head><title>Revenue Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #222; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        h2 { font-size: 14px; color: #888; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; font-size: 13px; }
        th { background: #f5f5f5; font-weight: 600; }
        tr:nth-child(even) { background: #fafafa; }
      </style></head><body>
        <h1>Revenue Analytics Report</h1>
        <h2>Generated ${new Date().toLocaleDateString()}</h2>
        ${summaryHTML}
        <table>
          <thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Status</th><th>Crypto</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
        <script>setTimeout(() => window.print(), 300);</script>
      </body></html>
    `);
    win.document.close();
    toast({ title: "PDF ready", description: "Print dialog opened in new tab" });
  }, [payments, totalConfirmed, totalPending, avgTransaction, toast]);

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={exportPDF} className="gap-1.5">
          <FileText className="w-3.5 h-3.5" /> Export PDF
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <DollarSign className="w-5 h-5 text-gain mx-auto mb-1" />
          <p className="text-xl font-display font-bold text-gain">${totalConfirmed}</p>
          <p className="text-xs text-muted-foreground">Confirmed</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <TrendingUp className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-xl font-display font-bold text-primary">${totalPending}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <BarChart3 className="w-5 h-5 text-secondary mx-auto mb-1" />
          <p className="text-xl font-display font-bold text-secondary">${avgTransaction}</p>
          <p className="text-xs text-muted-foreground">Avg Transaction</p>
        </div>
      </div>

      {/* Monthly Revenue Trend */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h4 className="font-display font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" /> Monthly Revenue Trend
        </h4>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis dataKey="month" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} axisLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 30%, 10%)",
                  border: "1px solid hsl(222, 20%, 18%)",
                  borderRadius: "0.5rem",
                  color: "hsl(210, 40%, 93%)",
                }}
                formatter={(value: number) => [`$${value}`, undefined]}
              />
              <Bar dataKey="confirmed" name="Confirmed" fill="hsl(149, 100%, 57%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="hsl(183, 100%, 50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">No payment data yet</p>
        )}
      </div>

      {/* Service & Crypto Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* By Service Type */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h4 className="font-display font-semibold mb-4 text-sm">Income by Service</h4>
          {serviceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={serviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {serviceData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 30%, 10%)",
                    border: "1px solid hsl(222, 20%, 18%)",
                    borderRadius: "0.5rem",
                    color: "hsl(210, 40%, 93%)",
                  }}
                  formatter={(value: number) => [`$${value}`]}
                />
                <Legend
                  wrapperStyle={{ fontSize: "11px", color: "hsl(215, 20%, 55%)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No confirmed payments</p>
          )}
        </div>

        {/* By Crypto Currency */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h4 className="font-display font-semibold mb-4 text-sm">Volume by Crypto</h4>
          {cryptoData.length > 0 ? (
            <div className="space-y-3">
              {cryptoData.map((item, i) => {
                const maxVal = Math.max(...cryptoData.map((d) => d.value));
                const pct = maxVal > 0 ? (item.value / maxVal) * 100 : 0;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{item.name}</span>
                      <span className="text-muted-foreground">${item.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No data</p>
          )}
        </div>
      </div>
    </div>
  );
};

function formatServiceName(name: string): string {
  return name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default RevenueAnalytics;
