import React, { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { PrivacyCleaner } from "@/components/features/PrivacyCleaner";
import { Encoder } from "@/components/features/Encoder";
import { Decoder } from "@/components/features/Decoder";
import { HistorySidebar } from "@/components/HistorySidebar";
import { useTheme } from "@/hooks/use-app-state";
import { Shield, Code, Unlock, Moon, Sun, History, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

type Tab = "privacy" | "encode" | "decode";

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>("privacy");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const tabs = [
    { id: "privacy", label: "Privacy Cleaner", icon: Shield, color: "var(--primary)" },
    { id: "encode", label: "Base64 Encoder", icon: Code, color: "var(--secondary)" },
    { id: "decode", label: "Base64 Decoder", icon: Unlock, color: "var(--accent)" },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Image / Effects */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
         <img 
            src={`${import.meta.env.BASE_URL}images/neon-bg.png`} 
            alt="Neon Background" 
            className="w-full h-full object-cover opacity-20 dark:opacity-40 object-center"
         />
         <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background to-background/90 backdrop-blur-[2px]"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 w-full border-b border-border/50 bg-background/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 glow-primary">
               <Shield className="w-5 h-5 text-primary absolute" />
            </div>
            <h1 className="font-display font-bold text-xl tracking-wide">
              Privacy<span className="text-primary font-light">Tools</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setIsHistoryOpen(true)} className="relative">
              <History className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        
        {/* Custom Animated Tabs */}
        <div className="w-full max-w-2xl mx-auto mb-8 relative z-10">
          <GlassCard className="p-1.5 flex gap-1 rounded-2xl relative">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`relative flex-1 py-3 px-4 text-sm font-medium font-display uppercase tracking-wider rounded-xl transition-colors duration-300 z-10 flex items-center justify-center gap-2
                    ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}
                  `}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-background dark:bg-muted/50 rounded-xl shadow-lg border border-border"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-20 flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isActive ? '' : 'opacity-70'}`} style={{ color: isActive ? `hsl(${tab.color})` : undefined }} /> 
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </GlassCard>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 relative z-10">
           <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
           >
             {activeTab === "privacy" && <PrivacyCleaner />}
             {activeTab === "encode" && <Encoder />}
             {activeTab === "decode" && <Decoder />}
           </motion.div>
        </div>
      </main>

      {/* History Sidebar Component */}
      <HistorySidebar isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
    </div>
  );
}
