import React, { useState } from "react";
import { Sidebar, PageId, navItems } from "@/components/layout/Sidebar";
import { PrivacyCleaner } from "@/components/features/PrivacyCleaner";
import { Encoder } from "@/components/features/Encoder";
import { Decoder } from "@/components/features/Decoder";
import { Dashboard } from "@/pages/Dashboard";
import { URLShortener } from "@/components/features/URLShortener";
import { Settings as SettingsPage } from "@/pages/Settings";
import { PasswordRemover } from "@/components/features/PasswordRemover";
import { HistorySidebar } from "@/components/HistorySidebar";
import { useTheme } from "@/hooks/use-app-state";
import { Moon, Sun, History, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const currentItem = navItems.find(item => item.id === activePage);
  const pageTitle = currentItem?.label || (activePage === "settings" ? "Settings" : "");

  return (
    <div className="min-h-screen relative overflow-hidden flex bg-background">
      {/* Background Image / Effects */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
         <img 
            src={`${import.meta.env.BASE_URL}images/neon-bg.png`} 
            alt="Neon Background" 
            className="w-full h-full object-cover opacity-20 dark:opacity-40 object-center"
         />
         <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background to-background/90 backdrop-blur-[2px]"></div>
      </div>

      {/* Sidebar */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-20 lg:pl-64 transition-all duration-300 min-w-0">
        
        {/* Header */}
        <header className="sticky top-0 z-30 w-full border-b border-border/50 bg-background/50 backdrop-blur-xl">
          <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileSidebarOpen(true)}>
                <Menu className="w-5 h-5" />
              </Button>
              <h1 className="font-display font-bold text-lg tracking-wide hidden sm:block">
                {pageTitle}
              </h1>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setIsHistoryOpen(true)}>
                <History className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={toggleTheme}>
                {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activePage === "dashboard" && <Dashboard navigate={(p) => setActivePage(p as PageId)} />}
              {activePage === "privacy" && <PrivacyCleaner />}
              {activePage === "encode" && <Encoder />}
              {activePage === "decode" && <Decoder />}
              {activePage === "url-shortener" && <URLShortener />}
              {activePage === "password-remover" && <PasswordRemover />}
              {activePage === "settings" && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* History Sidebar */}
      <HistorySidebar isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
    </div>
  );
}
