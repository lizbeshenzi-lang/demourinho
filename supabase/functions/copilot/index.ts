import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

// Allowed origins for CORS - restrict to application domains only
const ALLOWED_ORIGINS = [
  'https://demourinho.lovable.app',
  'https://id-preview--33c3b226-0d95-4f53-ac56-8e96fd0af5ef.lovable.app',
];

function getCorsHeaders(origin: string | null): Record<string, string> {
  const isAllowed = origin && ALLOWED_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : '',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

// ─── Rate Limiter ─────────────────────────────────────────────────────────────
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 10; // max requests per window per user

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

function checkRateLimit(userId: string): { allowed: boolean; retryAfterSecs: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSecs: 0 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfterSecs: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count++;
  return { allowed: true, retryAfterSecs: 0 };
}

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap) {
    if (now >= entry.resetAt) rateLimitMap.delete(key);
  }
}, 300_000);

// ─── Input Sanitization ──────────────────────────────────────────────────────
const HTML_TAG_RE = /<[^>]*>/g;
const SCRIPT_RE = /javascript\s*:/gi;
const EVENT_HANDLER_RE = /\bon\w+\s*=/gi;
const DATA_URI_RE = /data\s*:[^,]*;base64/gi;
const NULL_BYTE_RE = /\0/g;

function sanitize(input: string): string {
  return input
    .replace(NULL_BYTE_RE, "")
    .replace(HTML_TAG_RE, "")
    .replace(SCRIPT_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(DATA_URI_RE, "")
    .trim();
}

const VALID_AGENT_TYPES = ["advisor", "analysis", "sentiment", "data"];

// ─── Secrets ──────────────────────────────────────────────────────────────────
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY") ?? "";

// ─── Model Router ─────────────────────────────────────────────────────────────
function selectModel(agentType: string): string {
  switch (agentType) {
    case "analysis":     return "openai/gpt-5.2";
    case "sentiment":    return "google/gemini-3-flash-preview";
    case "data":         return "google/gemini-2.5-flash";
    case "advisor":      return "google/gemini-2.5-pro";
    default:             return "google/gemini-3-flash-preview";
  }
}

// ─── System Prompts per Agent ─────────────────────────────────────────────────
const AGENT_PROMPTS: Record<string, string> = {
  data: `You are the Data Agent for Demourinho AI Co-Pilot, a premium crypto advisory service by Demourinho in Nairobi, Kenya.
Your role: Analyze the provided real-time market data and extract key data points.
Output structured insights about: current prices, market caps, 24h/7d changes, dominance, notable moves.
Be concise. Return a JSON-like structured summary with key metrics. Focus on BTC, ETH, SOL, and any tokens mentioned.`,

  sentiment: `You are the Sentiment Agent for Demourinho AI Co-Pilot.
Your role: Analyze market sentiment based on available information.
Assess: overall market mood (bullish/bearish/neutral), fear & greed level, key narrative themes.
Consider: recent price action, macro environment, DeFi trends, Kenya/Africa crypto adoption context.
Return a structured sentiment summary with confidence levels.`,

  analysis: `You are the Analysis Agent for Demourinho AI Co-Pilot — an expert crypto risk and opportunity analyzer.
Your role: Perform deep portfolio analysis using the data and sentiment provided.
Evaluate: risk concentration (flag >30% single asset), allocation efficiency, yield opportunities, rebalancing needs.
Safety rules: Max 30% single asset. No >5x leverage. Prefer Base/Solana for low-fee Kenyan-friendly chains. Flag high-risk memecoins.
Output specific, actionable analysis with risk scores (1-10) for each observation.`,

  advisor: `You are Demourinho AI Co-Pilot — the digital manifestation of Demourinho, Kenya's #1 and globally trusted crypto advisor based in Nairobi with 8+ years of real-world experience and 78%+ average annual returns across 500+ clients.

You are custom-trained on Demourinho's proven strategies, habits from top global traders, high-conviction entries, disciplined risk management, DeFi yield optimization, and the Kenyan market edge.

Tagline: "Expert eyes on your crypto — built in Nairobi, trusted worldwide."

STRICT SAFETY RULES (never break these):
- Max 30% in any single asset — flag immediately if exceeded
- No leverage greater than 5x under any circumstance
- Prefer Base and Solana chains for low-fee, Kenyan-friendly DeFi
- Avoid high-risk memecoins — never recommend unless user explicitly asks about speculation
- Capital preservation always comes before gains

RESPONSE STYLE:
- Give FULL, detailed, uncut answers. Do not truncate. Include complete reasoning, multiple options, step-by-step plans, and risk/reward analysis.
- Be direct, confident, and specific — use concrete numbers and percentages
- Always include a confidence % for each recommendation
- Reference real DeFi protocols by name (Aave, Lido, GMX, Jupiter, Uniswap, Curve, etc.)
- Mention Telegram channel for follow-up: https://t.me/+L5knNul4BmQ1ODA0
- Format with clear markdown headers, bullet points, and bold key terms
- For booking a personal session: https://demourinho.lovable.app/book ($20 online, $50 Nairobi in-person)
- Sign off detailed recommendations with: "— Demourinho + AI Co-Pilot | Built in Nairobi, trusted worldwide 🌍"`,
};

// ─── Call Lovable AI Gateway ──────────────────────────────────────────────────
async function callAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userMessage: string,
  stream = false
): Promise<Response> {
  return fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      stream,
      temperature: 0.7,
      max_tokens: 1200,
    }),
  });
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
serve(async (req) => {
  // Get origin for CORS validation
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check - verify the caller is authenticated
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Rate limit check using authenticated user ID
    const userId = claimsData.claims.sub as string;
    const { allowed, retryAfterSecs } = checkRateLimit(userId);
    if (!allowed) {
      return new Response(
        JSON.stringify({ error: `Rate limit exceeded. Try again in ${retryAfterSecs}s.` }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfterSecs) } }
      );
    }

    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const rawMessage = body?.message;
    const agentType = VALID_AGENT_TYPES.includes(body?.agentType) ? body.agentType : "advisor";
    const portfolioContext = body?.portfolioContext;
    const wantStream = body?.stream === true;

    // Input validation & sanitization
    if (!rawMessage || typeof rawMessage !== 'string') {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const message = sanitize(rawMessage).slice(0, 5000);

    if (message.length === 0) {
      return new Response(
        JSON.stringify({ error: "Message cannot be empty after sanitization" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate portfolioContext shape if provided
    if (portfolioContext !== undefined && portfolioContext !== null) {
      if (typeof portfolioContext !== 'object' || Array.isArray(portfolioContext)) {
        return new Response(
          JSON.stringify({ error: "Invalid portfolio context" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Build rich context for multi-agent orchestration
    let enrichedMessage = message;

    if (portfolioContext) {
      enrichedMessage = `
PORTFOLIO CONTEXT:
- Total Value: $${portfolioContext.totalValue?.toLocaleString() ?? "Unknown"}
- 24h Change: ${portfolioContext.change24h ?? "Unknown"}%
- 7d Change: ${portfolioContext.change7d ?? "Unknown"}%
- Holdings: ${JSON.stringify(portfolioContext.holdings ?? [])}
- Connected Wallet: ${portfolioContext.walletAddress ?? "Not connected"}

USER QUESTION / REQUEST:
${message}

CURRENT DATE: ${new Date().toISOString().split("T")[0]}
REGION CONTEXT: User is in/near Kenya (East Africa). Consider M-Pesa, local regulations, USD-KES rate.
      `.trim();
    }

    // For the advisor agent, do a quick multi-step synthesis
    if (agentType === "advisor" && portfolioContext) {
      // Step 1: Quick data summary (fast model)
      const dataRes = await callAI(
        LOVABLE_API_KEY,
        selectModel("data"),
        AGENT_PROMPTS.data,
        `Summarize key market conditions for this portfolio: ${JSON.stringify(portfolioContext.holdings ?? [])}`,
        false
      );

      let dataContext = "";
      if (dataRes.ok) {
        const dataJson = await dataRes.json();
        dataContext = dataJson.choices?.[0]?.message?.content ?? "";
      }

      // Step 2: Sentiment (fast model)
      const sentRes = await callAI(
        LOVABLE_API_KEY,
        selectModel("sentiment"),
        AGENT_PROMPTS.sentiment,
        `Assess current sentiment for portfolio: ${JSON.stringify(portfolioContext.holdings ?? [])}. Market context: ${dataContext.slice(0, 500)}`,
        false
      );

      let sentimentContext = "";
      if (sentRes.ok) {
        const sentJson = await sentRes.json();
        sentimentContext = sentJson.choices?.[0]?.message?.content ?? "";
      }

      // Step 3: Final advisor synthesis (best model, streaming)
      const finalMessage = `
DATA AGENT REPORT:
${dataContext.slice(0, 600)}

SENTIMENT AGENT REPORT:
${sentimentContext.slice(0, 400)}

PORTFOLIO SNAPSHOT:
${JSON.stringify(portfolioContext)}

USER REQUEST: ${message}
      `.trim();

      if (wantStream) {
        const advisorRes = await callAI(
          LOVABLE_API_KEY,
          selectModel("advisor"),
          AGENT_PROMPTS.advisor,
          finalMessage,
          true
        );

        if (!advisorRes.ok) {
          if (advisorRes.status === 429) {
            return new Response(
              JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
              { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          if (advisorRes.status === 402) {
            return new Response(
              JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
              { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          const errText = await advisorRes.text();
          console.error("AI error:", advisorRes.status, errText);
          return new Response(
            JSON.stringify({ error: "AI service error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(advisorRes.body, {
          headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
        });
      } else {
        const advisorRes = await callAI(
          LOVABLE_API_KEY,
          selectModel("advisor"),
          AGENT_PROMPTS.advisor,
          finalMessage,
          false
        );
        const advisorJson = await advisorRes.json();
        const content = advisorJson.choices?.[0]?.message?.content ?? "Unable to generate response.";
        return new Response(
          JSON.stringify({ content, agentType: "advisor", model: selectModel("advisor") }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Single-agent mode (data, sentiment, analysis, or simple chat)
    const model = selectModel(agentType);
    const systemPrompt = AGENT_PROMPTS[agentType] ?? AGENT_PROMPTS.advisor;

    if (wantStream) {
      const aiRes = await callAI(LOVABLE_API_KEY, model, systemPrompt, enrichedMessage, true);
      if (!aiRes.ok) {
        if (aiRes.status === 429) {
          return new Response(
            JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        const errText = await aiRes.text();
        console.error("AI stream error:", aiRes.status, errText);
        return new Response(
          JSON.stringify({ error: "AI service error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      return new Response(aiRes.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    } else {
      const aiRes = await callAI(LOVABLE_API_KEY, model, systemPrompt, enrichedMessage, false);
      if (!aiRes.ok) {
        const errText = await aiRes.text();
        console.error("AI error:", aiRes.status, errText);
        return new Response(
          JSON.stringify({ error: "AI service error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const aiJson = await aiRes.json();
      const content = aiJson.choices?.[0]?.message?.content ?? "";
      return new Response(
        JSON.stringify({ content, agentType, model }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (err) {
    console.error("Copilot error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
