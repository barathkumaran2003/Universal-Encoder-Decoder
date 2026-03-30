import React, { useState } from "react";
import { LayoutDashboard, Shield, Code, Unlock, Link as LinkIcon, ShieldOff, Settings, Menu, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";

export type PageId = "dashboard" | "privacy" | "encode" | "decode" | "url-shortener" | "password-remover" | "settings";

interface SidebarProps {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const navItems = [
  { id: "dashboard" as PageId, label: "Dashboard", icon: LayoutDashboard, color: "var(--primary)" },
  { id: "privacy" as PageId, label: "Privacy Cleaner", icon: Shield, color: "var(--primary)" },
  { id: "encode" as PageId, label: "Encoder", icon: Code, color: "var(--secondary)" },
  { id: "decode" as PageId, label: "Decoder", icon: Unlock, color: "var(--accent)" },
  { id: "url-shortener" as PageId, label: "URL Shortener", icon: LinkIcon, color: "var(--primary)" },
  { id: "password-remover" as PageId, label: "Password Remover", icon: ShieldOff, color: "var(--accent)" },
];

export function Sidebar({ activePage, setActivePage, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useLocalStorage("sidebar_collapsed", false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const handleNavClick = (id: PageId) => {
    setActivePage(id);
    if (isMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const renderNavItems = () => (
    <div className="flex flex-col h-full py-6">
      <div className={`px-6 flex items-center mb-8 ${isCollapsed ? 'justify-center px-0' : 'justify-between'}`}>
        {(!isCollapsed || isMobileOpen) && (
          <h1 className="font-display font-bold text-xl tracking-wide">
            Privacy<span className="text-primary font-light">Tools</span>
          </h1>
        )}
        <Button variant="ghost" size="icon" onClick={toggleCollapse} className="hidden md:flex text-muted-foreground">
          {isCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </Button>
      </div>

      <nav className="flex-1 space-y-2 px-3">
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center relative py-3 px-4 rounded-xl transition-all duration-300 ${
                isCollapsed && !isMobileOpen ? 'justify-center' : 'justify-start gap-4'
              } ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeSidebarTab"
                  className="absolute inset-0 bg-primary/10 border border-primary/20 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon 
                className={`w-5 h-5 relative z-10 transition-colors ${isActive ? '' : 'opacity-70'}`} 
                style={{ color: isActive ? `hsl(${item.color})` : undefined }} 
              />
              {(!isCollapsed || isMobileOpen) && (
                <span className="relative z-10 font-medium font-display tracking-wide text-sm">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3 mt-auto pt-6 border-t border-border/50">
        <button
          onClick={() => handleNavClick("settings")}
          className={`w-full flex items-center relative py-3 px-4 rounded-xl transition-all duration-300 ${
            isCollapsed && !isMobileOpen ? 'justify-center' : 'justify-start gap-4'
          } ${activePage === "settings" ? 'text-foreground bg-white/10' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}
        >
          <Settings className="w-5 h-5 opacity-70" />
          {(!isCollapsed || isMobileOpen) && (
            <span className="font-medium font-display tracking-wide text-sm">Settings</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: isMobileOpen ? 0 : "-100%" }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className="fixed top-0 left-0 bottom-0 w-64 bg-background/95 backdrop-blur-xl border-r border-border/50 z-50 md:hidden shadow-2xl"
      >
        {renderNavItems()}
      </motion.div>

      {/* Desktop Sidebar */}
      <motion.div
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className="hidden md:block fixed top-0 left-0 bottom-0 bg-background/50 backdrop-blur-xl border-r border-border/50 z-40 overflow-hidden"
      >
        {renderNavItems()}
      </motion.div>
    </>
  );
}
