import React, { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { usePreferences, useHistory } from "@/hooks/use-app-state";
import { cleanText, PATTERNS } from "@/lib/utils";
import { Copy, Download, Shield, Mail, Phone, Link2, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function PrivacyCleaner() {
  const [preferences, setPreferences] = usePreferences();
  const { addEntry } = useHistory();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [stats, setStats] = useState({ emails: 0, phones: 0, links: 0 });
  const [isCopied, setIsCopied] = useState(false);

  // Process text on input or preference change
  useEffect(() => {
    if (!input) {
      setOutput("");
      setStats({ emails: 0, phones: 0, links: 0 });
      return;
    }
    const result = cleanText(input, preferences);
    setOutput(result.cleaned);
    setStats(result.stats);
  }, [input, preferences]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    
    // Save to history on action
    addEntry({
      type: "privacy",
      inputPreview: input.substring(0, 100),
      outputPreview: output.substring(0, 100),
      meta: stats
    });
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cleaned-text-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    addEntry({
      type: "privacy",
      inputPreview: input.substring(0, 100),
      outputPreview: output.substring(0, 100),
      meta: stats
    });
  };

  const togglePref = (key: keyof typeof preferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Helper to render output with styled markers
  const renderStyledOutput = () => {
    if (!output) return <span className="text-muted-foreground italic">Cleaned text will appear here...</span>;
    
    const parts = output.split(/(\[REMOVED_[A-Z]+\])/g);
    return parts.map((part, i) => {
      if (part.startsWith("[REMOVED_")) {
        let colorClass = "text-accent border-accent/30 bg-accent/10";
        if (part.includes("EMAIL")) colorClass = "text-primary border-primary/30 bg-primary/10";
        if (part.includes("PHONE")) colorClass = "text-secondary border-secondary/30 bg-secondary/10";
        
        return (
          <span key={i} className={`inline-block px-1.5 py-0.5 mx-0.5 rounded text-xs font-bold border ${colorClass}`}>
            {part.replace(/[\[\]]/g, '')}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4 flex flex-col h-full">
        
        {/* Filters Panel */}
        <GlassCard className="p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium font-display text-muted-foreground uppercase tracking-wider">
            <Shield className="w-4 h-4 text-primary" />
            Filters
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => togglePref('removeEmails')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                preferences.removeEmails 
                ? "bg-primary/20 text-primary border border-primary/50 shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                : "bg-muted text-muted-foreground border border-transparent hover:bg-muted/80"
              }`}
            >
              <Mail className="w-3 h-3" /> Emails
            </button>
            <button
              onClick={() => togglePref('removePhones')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                preferences.removePhones 
                ? "bg-secondary/20 text-secondary border border-secondary/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]" 
                : "bg-muted text-muted-foreground border border-transparent hover:bg-muted/80"
              }`}
            >
              <Phone className="w-3 h-3" /> Phones
            </button>
            <button
              onClick={() => togglePref('removeLinks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                preferences.removeLinks 
                ? "bg-accent/20 text-accent border border-accent/50 shadow-[0_0_10px_rgba(236,72,153,0.3)]" 
                : "bg-muted text-muted-foreground border border-transparent hover:bg-muted/80"
              }`}
            >
              <Link2 className="w-3 h-3" /> Links
            </button>
          </div>
        </GlassCard>

        {/* Input Area */}
        <GlassCard className="flex-1 flex flex-col relative group">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            {input && (
              <Button variant="ghost" size="icon" onClick={() => setInput("")} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
          <Textarea 
            placeholder="Paste sensitive text here containing emails, phone numbers, or links..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 p-6 text-base leading-relaxed h-[300px] lg:h-auto"
          />
        </GlassCard>
      </div>

      <div className="space-y-4 flex flex-col h-full">
        {/* Stats Panel */}
        <GlassCard className="p-4 flex gap-6 items-center bg-gradient-to-br from-background to-background/50">
          <div className="text-sm font-medium font-display text-muted-foreground uppercase tracking-wider">
            Detected
          </div>
          <div className="flex gap-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-primary font-display leading-none">{stats.emails}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Emails</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-secondary font-display leading-none">{stats.phones}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Phones</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-accent font-display leading-none">{stats.links}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Links</span>
            </div>
          </div>
        </GlassCard>

        {/* Output Area */}
        <GlassCard className="flex-1 flex flex-col relative bg-muted/30">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <AnimatePresence>
              {isCopied && (
                <motion.span 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="absolute -top-8 right-0 text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded"
                >
                  Copied!
                </motion.span>
              )}
            </AnimatePresence>
            <Button variant="glass" size="icon" onClick={handleCopy} disabled={!output}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="glass" size="icon" onClick={handleDownload} disabled={!output}>
              <Download className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 p-6 text-base leading-relaxed overflow-y-auto whitespace-pre-wrap font-sans min-h-[300px] lg:min-h-0">
            {renderStyledOutput()}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
