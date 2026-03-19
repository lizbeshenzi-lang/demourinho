import { Link } from "react-router-dom";
import { LogIn } from "lucide-react";
import demourinhoLogo from "@/assets/demourinho-logo.png";
import NewsletterForm from "@/components/NewsletterForm";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const Footer = () => (
  <footer className="border-t border-border bg-card/50">
    <div className="container mx-auto px-4 py-12">
      {/* Newsletter CTA */}
      <div className="mb-10 bg-gradient-to-r from-primary/5 via-card to-secondary/5 rounded-xl border border-border p-6 text-center space-y-3">
        <h3 className="font-display font-bold text-lg">📬 Join Demourinho's Free Daily Insights</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">Daily market analysis, signals &amp; portfolio tips from Kenya's #1 advisor</p>
        <div className="max-w-lg mx-auto">
          <NewsletterForm source="footer" compact />
        </div>
        <p className="text-xs text-muted-foreground">
          Join the{" "}
          <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline inline-flex items-center gap-1">
            <TelegramIcon /> Telegram channel
          </a>{" "}for daily signals &amp; community
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <img src={demourinhoLogo} alt="Demourinho" className="h-8 w-8" />
            <span className="font-display text-lg font-bold text-gradient">Demourinho</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Expert eyes on your crypto — built in Nairobi, trusted worldwide.
          </p>
          <p className="text-xs text-muted-foreground font-semibold">Kenya's #1 &amp; Globally Trusted Crypto Advisor</p>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground flex items-center gap-1">
              <TelegramIcon />
              <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">Join Channel</a>
              {" "}|{" "}
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="text-[#229ED9] hover:underline">@de_mourinho</a>
            </p>
            <p className="text-muted-foreground">
              ✉️ <a href="mailto:kitwikila@gmail.com" className="text-primary hover:underline">kitwikila@gmail.com</a>
            </p>
            <p className="text-muted-foreground text-xs">
              📞 <a href="https://wa.me/254713017226" target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp 0713 017 226</a>
            </p>
          </div>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4">Platform</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
            <li><Link to="/tracker" className="hover:text-primary transition-colors">Free Tracker</Link></li>
            <li><Link to="/services" className="hover:text-primary transition-colors">Services &amp; Pricing</Link></li>
            <li><Link to="/book" className="hover:text-primary transition-colors">Book Consultation</Link></li>
            <li><Link to="/copilot" className="hover:text-secondary transition-colors">AI Co-Pilot</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-primary transition-colors">About Demourinho</Link></li>
            <li><Link to="/resources" className="hover:text-primary transition-colors">Resources</Link></li>
            <li>
              <Link to="/portal" className="hover:text-primary transition-colors font-semibold text-primary flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5" /> Client Portal / Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4">Community</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <a href="https://t.me/+L5knNul4BmQ1ODA0" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#229ED9] hover:underline font-medium">
                <TelegramIcon /> Daily Signals Channel
              </a>
            </li>
            <li>
              <a href="https://t.me/de_mourinho" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#229ED9] hover:underline">
                <TelegramIcon /> DM Demourinho
              </a>
            </li>
            <li>
              <a href="https://wa.me/254713017226" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/60 hover:text-muted-foreground transition-colors text-xs">
                💬 WhatsApp (secondary)
              </a>
            </li>
            <li className="text-muted-foreground text-xs">Legal</li>
            <li className="text-muted-foreground text-xs cursor-pointer hover:text-foreground">Privacy Policy</li>
            <li className="text-muted-foreground text-xs cursor-pointer hover:text-foreground">Risk Disclaimer</li>
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-border text-center space-y-2">
        <p className="text-xs text-muted-foreground">
          ⚠️ Not financial advice. Cryptocurrency investments are volatile and risky. Past performance does not guarantee future results. 78% average returns are historical and not guaranteed.
        </p>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Demourinho. Founded by Demourinho in Nairobi, Kenya. Kenya's #1 &amp; Globally Trusted Crypto Advisor.
        </p>
        <p className="text-xs text-muted-foreground">
          Made with ❤️ by <a href="https://munuvetech.lovable.app/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">MunuveTech</a>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
