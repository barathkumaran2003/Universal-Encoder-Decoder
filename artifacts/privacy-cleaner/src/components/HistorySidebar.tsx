import React, { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { useHistory, HistoryEntry } from "@/hooks/use-app-state";
import { formatDistanceToNow } from "date-fns";
import { History, Search, Trash2, Shield, Code, Unlock, X, Link as LinkIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function HistorySidebar({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { history, removeEntry, clearHistory } = useHistory();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = history.filter(item => 
    item.inputPreview.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.outputPreview.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getIcon = (type: string) => {
    switch(type) {
      case 'privacy': return <Shield className="w-4 h-4 text-primary" />;
      case 'encoded': return <Code className="w-4 h-4 text-secondary" />;
      case 'decoded': return <Unlock className="w-4 h-4 text-accent" />;
      case 'url_shortened': return <LinkIcon className="w-4 h-4 text-primary" />;
      default: return <History className="w-4 h-4" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-sm z-50 p-4"
          >
            <GlassCard variant="panel" className="w-full h-full flex flex-col shadow-2xl border-l-white/20">
              <div className="p-4 border-b border-border flex justify-between items-center">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <History className="w-5 h-5" /> Activity Log
                </h2>
                <div className="flex gap-2">
                  {history.length > 0 && (
                    <button onClick={clearHistory} className="p-2 text-muted-foreground hover:text-destructive rounded-full hover:bg-destructive/10 transition-colors" title="Clear All">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 border-b border-border bg-background/30">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input 
                    type="text" 
                    placeholder="Search history..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-background/50 border border-border rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {filteredHistory.length === 0 ? (
                  <div className="text-center text-muted-foreground py-10 opacity-50 flex flex-col items-center">
                     <History className="w-12 h-12 mb-3" />
                     <p>No history found</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {filteredHistory.map((item) => (
                      <motion.div 
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-3 rounded-xl bg-background/40 border border-border group hover:border-primary/50 transition-colors relative"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {getIcon(item.type)} {item.type}
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                          </span>
                        </div>
                        <div className="space-y-1 mt-2">
                          <div className="text-xs text-foreground/70 truncate border-l-2 border-muted pl-2">
                            {item.inputPreview || "..."}
                          </div>
                          <div className="text-xs font-mono text-foreground truncate border-l-2 border-primary/50 pl-2">
                            {item.outputPreview || "..."}
                          </div>
                        </div>
                        <button 
                          onClick={() => removeEntry(item.id)}
                          className="absolute top-2 right-2 p-1.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive bg-background/80 rounded backdrop-blur transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </GlassCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
