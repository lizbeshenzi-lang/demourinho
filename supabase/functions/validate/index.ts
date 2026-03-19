import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// ─── Sanitization ─────────────────────────────────────────────────────────────
const HTML_TAG_RE = /<[^>]*>/g;
const SCRIPT_RE = /javascript\s*:/gi;
const EVENT_HANDLER_RE = /\bon\w+\s*=/gi;
const DATA_URI_RE = /data\s*:[^,]*;base64/gi;
const NULL_BYTE_RE = /\0/g;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d[\d\s()-]{7,19}$/;

function sanitize(input: string): string {
  return input
    .replace(NULL_BYTE_RE, "")
    .replace(HTML_TAG_RE, "")
    .replace(SCRIPT_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(DATA_URI_RE, "")
    .trim();
}

function sanitizeEmail(input: string): string {
  return sanitize(input).toLowerCase().replace(/[^a-z0-9.@+_-]/g, "");
}

function sanitizePhone(input: string): string {
  return input.replace(/[^\d+\s()-]/g, "").trim();
}

// ─── Rate Limiter (by IP) ─────────────────────────────────────────────────────
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function checkRate(key: string): boolean {
  const now = Date.now();
  const entry = rateLimits.get(key);
  if (!entry || now >= entry.resetAt) {
    rateLimits.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count++;
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateLimits) {
    if (now >= v.resetAt) rateLimits.delete(k);
  }
}, 300_000);

// ─── Handler ──────────────────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    // Rate limit by IP
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRate(clientIP)) {
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { action } = body;

    // ── Subscribe action ──────────────────────────────────────────────────
    if (action === "subscribe") {
      const email = sanitizeEmail((body.email ?? "").slice(0, 255));
      const rawPhone = sanitizePhone((body.phone ?? "").slice(0, 20));
      const source = sanitize((body.source ?? "footer").slice(0, 50));

      if (!email || !EMAIL_RE.test(email)) {
        return new Response(
          JSON.stringify({ error: "Valid email is required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (rawPhone && !PHONE_RE.test(rawPhone)) {
        return new Response(
          JSON.stringify({ error: "Invalid phone number format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Normalize phone
      let phone = rawPhone;
      if (phone && !phone.startsWith("+")) {
        phone = "+254" + phone.replace(/^0/, "");
      }

      const supabaseAdmin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );

      const { error } = await supabaseAdmin.from("subscribers").insert({
        email,
        phone: phone || null,
        source,
      });

      if (error && error.code === "23505") {
        return new Response(
          JSON.stringify({ status: "already_subscribed" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (error) throw error;

      return new Response(
        JSON.stringify({ status: "subscribed" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Update profile action ─────────────────────────────────────────────
    if (action === "update_profile") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const supabaseClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } }
      );

      const token = authHeader.replace("Bearer ", "");
      const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const userId = claimsData.claims.sub as string;
      const fullName = sanitize((body.full_name ?? "").slice(0, 100));
      const rawPhone = sanitizePhone((body.phone ?? "").slice(0, 20));
      const newsletter = body.newsletter_subscribed === true;

      if (rawPhone && !PHONE_RE.test(rawPhone)) {
        return new Response(
          JSON.stringify({ error: "Invalid phone number format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      let phone = rawPhone;
      if (phone && !phone.startsWith("+")) {
        phone = "+254" + phone.replace(/^0/, "");
      }

      const { error } = await supabaseClient.from("profiles").update({
        full_name: fullName || null,
        phone: phone || null,
        newsletter_subscribed: newsletter,
      }).eq("user_id", userId);

      if (error) throw error;

      return new Response(
        JSON.stringify({ status: "updated" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Booking validation action ─────────────────────────────────────────
    if (action === "validate_booking") {
      const name = sanitize((body.name ?? "").slice(0, 100));
      const email = sanitizeEmail((body.email ?? "").slice(0, 255));
      const notes = sanitize((body.notes ?? "").slice(0, 1000));
      const rawPhone = sanitizePhone((body.phone ?? "").slice(0, 20));

      const errors: string[] = [];
      if (!name || name.length < 2) errors.push("Name must be at least 2 characters");
      if (!email || !EMAIL_RE.test(email)) errors.push("Valid email is required");
      if (rawPhone && !PHONE_RE.test(rawPhone)) errors.push("Invalid phone number");
      if (notes.length > 1000) errors.push("Notes must be under 1000 characters");

      return new Response(
        JSON.stringify({ valid: errors.length === 0, errors, sanitized: { name, email, notes, phone: rawPhone } }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unknown action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Validate error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
