import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WagmiProvider } from "wagmi";
import { wagmiConfig } from "@/lib/wagmi-config";
import Layout from "./components/Layout";
import Index from "./pages/Index";
import Tracker from "./pages/Tracker";
import Services from "./pages/Services";
import Book from "./pages/Book";
import About from "./pages/About";
import Resources from "./pages/Resources";
import Portal from "./pages/Portal";
import Copilot from "./pages/Copilot";
import NotFound from "./pages/NotFound";
import CopilotFloat from "./components/CopilotFloat";

const queryClient = new QueryClient();

const App = () => (
  <WagmiProvider config={wagmiConfig}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/tracker" element={<Tracker />} />
              <Route path="/copilot" element={<Copilot />} />
              <Route path="/services" element={<Services />} />
              <Route path="/book" element={<Book />} />
              <Route path="/about" element={<About />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/portal" element={<Portal />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <CopilotFloat />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </WagmiProvider>
);

export default App;
