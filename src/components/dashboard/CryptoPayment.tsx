import { useState, useEffect } from "react";
import { Copy, CheckCircle, Wallet, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAccount, useSendTransaction } from "wagmi";
import { parseEther } from "viem";

// Default USDT TRC20 wallet (primary)
const DEFAULT_USDT_WALLET = "TG8HgvNsxCAKFoU6FUvFCcEMK5Uw7YWpKU";
const DEFAULT_ETH_WALLET = "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18";

const paymentOptions = [
  { label: "Quick Snapshot", amount: 15, description: "30-min portfolio review" },
  { label: "Strategy Session", amount: 20, description: "1-hour deep dive" },
  { label: "Full Portfolio Audit", amount: 99, description: "Comprehensive audit" },
  { label: "Monthly Retainer", amount: 149, description: "Ongoing advisory" },
  { label: "Crypto Course", amount: 500, description: "Full 8-module course" },
  { label: "Custom Amount", amount: 0, description: "Enter your own amount" },
];

interface CryptoPaymentProps {
  userId: string;
}

const CryptoPayment = ({ userId }: CryptoPaymentProps) => {
  const { toast } = useToast();
  const { address, isConnected } = useAccount();
  const { sendTransaction, isPending } = useSendTransaction();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [copiedUsdt, setCopiedUsdt] = useState(false);
  const [copiedEth, setCopiedEth] = useState(false);
  const [payMethod, setPayMethod] = useState<"usdt" | "eth">("usdt");

  // Admin-configurable wallets (could be loaded from DB in future)
  const [usdtWallet] = useState(DEFAULT_USDT_WALLET);
  const [ethWallet] = useState(DEFAULT_ETH_WALLET);

  const copyAddress = (type: "usdt" | "eth") => {
    const addr = type === "usdt" ? usdtWallet : ethWallet;
    navigator.clipboard.writeText(addr);
    if (type === "usdt") {
      setCopiedUsdt(true);
      setTimeout(() => setCopiedUsdt(false), 2000);
    } else {
      setCopiedEth(true);
      setTimeout(() => setCopiedEth(false), 2000);
    }
    toast({ title: `${type === "usdt" ? "USDT TRC20" : "ETH"} wallet address copied!` });
  };

  const getAmount = () => {
    if (selectedOption === null) return 0;
    const opt = paymentOptions[selectedOption];
    return opt.amount === 0 ? parseFloat(customAmount) || 0 : opt.amount;
  };

  const ethAmount = getAmount() / 2000;

  const handleSendETH = async () => {
    if (!isConnected || ethAmount <= 0) return;

    try {
      sendTransaction(
        {
          to: ethWallet as `0x${string}`,
          value: parseEther(ethAmount.toFixed(8)),
        },
        {
          onSuccess: async (hash) => {
            await supabase.from("payments").insert({
              user_id: userId,
              amount: getAmount(),
              currency: "USD",
              crypto_currency: "ETH",
              tx_hash: hash,
              wallet_from: address,
              wallet_to: ethWallet,
              status: "pending",
              description: selectedOption !== null ? paymentOptions[selectedOption].label : "Payment",
              service_type: selectedOption !== null ? paymentOptions[selectedOption].label : "custom",
            });
            toast({ title: "Transaction sent! 🎉", description: `Tx: ${hash.slice(0, 10)}...` });
          },
          onError: (err) => {
            toast({ title: "Transaction failed", description: err.message, variant: "destructive" });
          },
        }
      );
    } catch (err) {
      toast({ title: "Error", description: "Failed to send transaction", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-display font-semibold flex items-center gap-2">
        <Wallet className="w-5 h-5 text-primary" /> Pay Demourinho
      </h3>

      {/* Payment Method Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setPayMethod("usdt")}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors border ${
            payMethod === "usdt"
              ? "border-[#26a17b] bg-[#26a17b]/10 text-[#26a17b]"
              : "border-border bg-card text-muted-foreground hover:border-[#26a17b]/30"
          }`}
        >
          💵 USDT (TRC20) — Recommended
        </button>
        <button
          onClick={() => setPayMethod("eth")}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors border ${
            payMethod === "eth"
              ? "border-[#627eea] bg-[#627eea]/10 text-[#627eea]"
              : "border-border bg-card text-muted-foreground hover:border-[#627eea]/30"
          }`}
        >
          ⟠ ETH / ERC-20
        </button>
      </div>

      {/* USDT TRC20 Wallet (Primary) */}
      {payMethod === "usdt" && (
        <div className="bg-card rounded-xl border border-[#26a17b]/30 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#26a17b]/10 text-[#26a17b] font-bold">⭐ PRIMARY</span>
            <p className="text-sm font-semibold">USDT (TRC20 — Tron Network)</p>
          </div>
          <p className="text-xs text-muted-foreground">Send USDT to this TRC20 address. Lowest fees, fastest confirmation.</p>
          <div className="flex items-center gap-2 bg-muted rounded-lg p-3">
            <code className="text-xs text-[#26a17b] font-mono flex-1 truncate">{usdtWallet}</code>
            <Button variant="ghost" size="sm" onClick={() => copyAddress("usdt")} className="flex-shrink-0">
              {copiedUsdt ? <CheckCircle className="w-4 h-4 text-gain" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">⚠️ Only send USDT on <strong>TRC20 (Tron)</strong> network. Other networks will result in lost funds.</p>
        </div>
      )}

      {/* ETH Wallet */}
      {payMethod === "eth" && (
        <div className="bg-card rounded-xl border border-[#627eea]/30 p-4 space-y-3">
          <p className="text-sm font-semibold">ETH / ERC-20 Wallet</p>
          <p className="text-xs text-muted-foreground">Send ETH, USDT, USDC on Ethereum, Base, Arbitrum, Optimism</p>
          <div className="flex items-center gap-2 bg-muted rounded-lg p-3">
            <code className="text-xs text-[#627eea] font-mono flex-1 truncate">{ethWallet}</code>
            <Button variant="ghost" size="sm" onClick={() => copyAddress("eth")} className="flex-shrink-0">
              {copiedEth ? <CheckCircle className="w-4 h-4 text-gain" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      )}

      {/* Service Selection */}
      <div className="space-y-2">
        <p className="text-sm font-semibold">Select Service</p>
        <div className="grid grid-cols-2 gap-2">
          {paymentOptions.map((opt, i) => (
            <button
              key={i}
              onClick={() => setSelectedOption(i)}
              className={`text-left p-3 rounded-lg border transition-colors ${
                selectedOption === i
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-primary/30"
              }`}
            >
              <p className="font-semibold text-sm">{opt.label}</p>
              {opt.amount > 0 && <p className="text-primary font-bold">${opt.amount}</p>}
              <p className="text-xs text-muted-foreground">{opt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {selectedOption !== null && paymentOptions[selectedOption].amount === 0 && (
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">Amount (USD)</label>
          <Input
            type="number"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="Enter amount"
            className="bg-surface border-border"
          />
        </div>
      )}

      {/* On-Chain Send Button (ETH only) */}
      {selectedOption !== null && getAmount() > 0 && payMethod === "eth" && (
        <div className="bg-card rounded-xl border border-primary/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Amount:</span>
            <span className="font-bold text-gradient">${getAmount()}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>≈ ETH:</span>
            <span>{ethAmount.toFixed(6)} ETH</span>
          </div>

          {isConnected ? (
            <Button onClick={handleSendETH} disabled={isPending} className="w-full glow-cyan">
              {isPending ? "Sending..." : `Send ${ethAmount.toFixed(6)} ETH to Demourinho`}
            </Button>
          ) : (
            <div className="text-center space-y-2">
              <p className="text-xs text-muted-foreground">Connect your wallet on the Tracker page to pay on-chain</p>
              <Button asChild variant="outline" size="sm">
                <a href="/tracker">Connect Wallet <ExternalLink className="w-3 h-3 ml-1" /></a>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* USDT amount summary */}
      {selectedOption !== null && getAmount() > 0 && payMethod === "usdt" && (
        <div className="bg-card rounded-xl border border-[#26a17b]/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Amount to send:</span>
            <span className="font-bold text-[#26a17b]">${getAmount()} USDT</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Copy the TRC20 address above and send <strong>${getAmount()} USDT</strong> from your wallet app (TronLink, Trust Wallet, etc.)
          </p>
          <Button onClick={() => copyAddress("usdt")} className="w-full" variant="outline">
            <Copy className="w-4 h-4 mr-2" /> Copy USDT TRC20 Address
          </Button>
        </div>
      )}
    </div>
  );
};

export default CryptoPayment;
