import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Phone, Mail, Bell, Save, Loader2, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRateLimit } from "@/hooks/use-rate-limit";
import { sanitizeText, sanitizePhone, isValidPhone, truncate } from "@/lib/sanitize";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface ProfileSettingsProps {
  user: SupabaseUser;
  onProfileUpdate?: () => void;
}

const ProfileSettings = ({ user, onProfileUpdate }: ProfileSettingsProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  
  // Rate limit: 5 attempts per 2 minutes, 60s cooldown
  const rateLimit = useRateLimit({ maxAttempts: 5, windowMs: 120000, cooldownMs: 60000 });

  useEffect(() => {
    const loadProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone, newsletter_subscribed")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setFullName(data.full_name || "");
        setPhone(data.phone?.replace(/^\+254/, "") || "");
        setNewsletter(data.newsletter_subscribed);
      }
      setLoading(false);
    };
    loadProfile();
  }, [user.id]);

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

  const handleSave = async (e: React.FormEvent) => {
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

    setSaving(true);
    setSaved(false);

    const cleanName = sanitizeText(truncate(fullName, 100));
    const cleanPhone = sanitizePhone(truncate(phone, 20));

    if (cleanPhone && !isValidPhone(cleanPhone)) {
      rateLimit.recordAttempt();
      toast({ title: "Invalid phone", description: "Please enter a valid phone number.", variant: "destructive" });
      setSaving(false);
      return;
    }

    rateLimit.recordAttempt();

    // Server-side validation via edge function
    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const resp = await fetch(`${SUPABASE_URL}/functions/v1/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          action: "update_profile",
          full_name: cleanName,
          phone: cleanPhone,
          newsletter_subscribed: newsletter,
        }),
      });
      const result = await resp.json();

      if (!resp.ok) {
        throw new Error(result.error || "Update failed");
      }

      setSaved(true);
      toast({ title: "Profile updated! ✅" });
      onProfileUpdate?.();
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Profile Card */}
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg">Profile Settings</h3>
            <p className="text-xs text-muted-foreground">Update your personal information</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Rate limit warning */}
          {rateLimit.isLimited && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Too many attempts. Please wait {rateLimit.secondsUntilReset}s before trying again.</span>
            </div>
          )}

          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Mail className="w-3.5 h-3.5" /> Email
            </Label>
            <Input
              value={user.email || ""}
              disabled
              className="bg-muted border-border h-11 opacity-60 cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="fullName" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <User className="w-3.5 h-3.5" /> Full Name
            </Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              maxLength={100}
              className="bg-surface border-border h-11"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="w-3.5 h-3.5" /> Phone Number
            </Label>
            <div className="flex gap-2">
              <span className="flex items-center px-3 bg-muted border border-border rounded-md text-sm text-muted-foreground h-11">
                +254
              </span>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="713 017 226"
                className="bg-surface border-border h-11"
              />
            </div>
          </div>

          {/* Newsletter */}
          <div className="flex items-center justify-between rounded-xl bg-muted/50 border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bell className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Newsletter & Insights</p>
                <p className="text-xs text-muted-foreground">Daily crypto insights from Demourinho</p>
              </div>
            </div>
            <Switch checked={newsletter} onCheckedChange={setNewsletter} />
          </div>

          {/* Save Button */}
          <Button
            type="submit"
            disabled={saving || rateLimit.isLimited}
            className="w-full h-11 text-sm font-semibold glow-cyan"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : saved ? (
              <CheckCircle className="w-4 h-4 mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
          </Button>
        </form>
      </div>

      {/* Account Info */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <h4 className="text-sm font-semibold mb-3">Account Info</h4>
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>User ID</span>
            <span className="font-mono truncate ml-4 max-w-[200px]">{user.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Joined</span>
            <span>{new Date(user.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
          </div>
          <div className="flex justify-between">
            <span>Last sign in</span>
            <span>{user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : "—"}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileSettings;
