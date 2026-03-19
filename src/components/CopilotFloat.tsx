import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { sanitizeText, truncate } from "@/lib/sanitize";

interface QuickMessage {
  role: "user" | "assistant";
  content: string;
}

const CopilotFloat = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<QuickMessage[]>([
    { role: "assistant", content: "👋 Hi! I'm Demourinho AI. Ask me anything about crypto or your portfolio!" },
  ]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = sanitizeText(truncate(input, 500));
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ message: userMsg, agentType: "advisor", stream: false }),
      });
      if (resp.ok) {
        const data = await resp.json();
        // Trim to first 300 chars for the float widget
        const short = (data.content ?? "").slice(0, 300) + ((data.content ?? "").length > 300 ? "..." : "");
        setMessages((prev) => [...prev, { role: "assistant", content: short || "Let me connect you to the full Co-Pilot for a detailed answer." }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "For detailed advice, open the full AI Co-Pilot ↗" }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection issue — try the full Co-Pilot page." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-80 bg-card border border-secondary/30 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-secondary/10 border-b border-secondary/20">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-secondary" />
                <span className="text-sm font-display font-semibold">Demourinho AI</span>
                <span className="w-2 h-2 rounded-full bg-gain animate-pulse" />
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-56 overflow-y-auto p-3 space-y-2">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] text-xs px-3 py-2 rounded-xl ${
                    msg.role === "user"
                      ? "bg-primary/10 border border-primary/20 text-foreground"
                      : "bg-surface border border-border text-muted-foreground"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin text-secondary" />
                  <span className="text-xs text-muted-foreground">Thinking...</span>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-border p-3 space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  className="bg-surface border-border text-xs h-8"
                />
                <Button size="sm" onClick={send} disabled={!input.trim() || loading} className="bg-secondary hover:bg-secondary/90 text-background h-8 w-8 p-0">
                  <Send className="w-3 h-3" />
                </Button>
              </div>
              <Link to="/copilot" onClick={() => setOpen(false)}>
                <Button variant="outline" size="sm" className="w-full text-xs h-7 border-secondary/30 hover:bg-secondary/10">
                  <Sparkles className="mr-1 w-3 h-3" /> Open Full Co-Pilot
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-4 sm:right-6 z-50 w-14 h-14 rounded-full bg-secondary border border-secondary/50 flex items-center justify-center shadow-lg glow-purple"
        title="Talk to Demourinho AI"
      >
        {open ? <X className="w-5 h-5 text-background" /> : <Bot className="w-6 h-6 text-background" />}
      </motion.button>
    </>
  );
};

export default CopilotFloat;
