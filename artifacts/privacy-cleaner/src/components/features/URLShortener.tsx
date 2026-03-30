import React, { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUrlHistory, useHistory } from "@/hooks/use-app-state";
import { Copy, Link2, ExternalLink, Trash2, Scissors } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export function URLShortener() {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const { urlHistory, addUrl, removeUrl, incrementClicks } = useUrlHistory();
  const { addEntry } = useHistory();
  const { toast } = useToast();

  const handleShorten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    try {
      new URL(url); // basic validation
    } catch {
      toast({ title: "Invalid URL", description: "Please enter a valid URL including http:// or https://", variant: "destructive" });
      return;
    }

    if (customCode && customCode.length > 8) {
      toast({ title: "Invalid Code", description: "Custom code must be 8 characters or less", variant: "destructive" });
      return;
    }

    const newEntry = addUrl(url, customCode);
    
    addEntry({
      type: "url_shortened",
      inputPreview: url.substring(0, 50),
      outputPreview: `privacytools.local/${newEntry.shortCode}`,
    });

    setUrl("");
    setCustomCode("");
    toast({ title: "URL Shortened", description: "Your URL has been successfully shortened." });
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const handleSimulateClick = (id: string, originalUrl: string) => {
    incrementClicks(id);
    window.open(originalUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <GlassCard className="p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2 mb-2">
            <Scissors className="w-6 h-6 text-primary" /> Local URL Shortener
          </h2>
          <p className="text-muted-foreground">
            Create short links that live only in your browser. This is a demo showing how data can be managed completely client-side.
          </p>
        </div>

        <form onSubmit={handleShorten} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Original URL</label>
            <Input 
              placeholder="https://example.com/very/long/url..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="bg-background/50 h-12"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium flex justify-between">
              <span>Custom Code (Optional)</span>
              <span className="text-muted-foreground">Max 8 chars</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground bg-muted/30 px-4 py-3 rounded-md border border-border">
                privacytools.local/
              </span>
              <Input 
                placeholder="custom"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                maxLength={8}
                className="bg-background/50 h-12"
              />
              <Button type="submit" className="h-12 px-8 bg-gradient-to-r from-primary to-secondary hover:opacity-90 border-0">
                Shorten
              </Button>
            </div>
          </div>
        </form>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-display font-bold mb-6">Your Links</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/20">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Short Link</th>
                <th className="px-4 py-3">Original URL</th>
                <th className="px-4 py-3 text-center">Clicks</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 rounded-tr-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {urlHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No URLs shortened yet.
                    </td>
                  </tr>
                ) : (
                  urlHistory.map((item) => {
                    const shortUrl = `privacytools.local/${item.shortCode}`;
                    return (
                      <motion.tr 
                        key={item.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="border-b border-border/50 hover:bg-muted/10 transition-colors"
                      >
                        <td className="px-4 py-4 font-medium text-primary">
                          {shortUrl}
                        </td>
                        <td className="px-4 py-4 truncate max-w-[200px] text-muted-foreground" title={item.originalUrl}>
                          {item.originalUrl}
                        </td>
                        <td className="px-4 py-4 text-center font-mono font-bold">
                          {item.clicks}
                        </td>
                        <td className="px-4 py-4 text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(item.createdAt, { addSuffix: true })}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleSimulateClick(item.id, item.originalUrl)}
                              title="Visit link"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleCopy(shortUrl)}
                              title="Copy link"
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => removeUrl(item.id)}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
