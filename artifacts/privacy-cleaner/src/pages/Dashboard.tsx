import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { useHistory, useUrlHistory } from "@/hooks/use-app-state";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { Shield, Code, Unlock, Link as LinkIcon, ShieldOff, History, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardProps {
  navigate: (page: string) => void;
}

export function Dashboard({ navigate }: DashboardProps) {
  const { history } = useHistory();
  const { urlHistory } = useUrlHistory();

  const privacyCount = history.filter(h => h.type === "privacy").length;
  const encodedCount = history.filter(h => h.type === "encoded").length;
  const decodedCount = history.filter(h => h.type === "decoded").length;
  const urlsCount = urlHistory.length;
  const unlockedCount = history.filter(h => h.type === "password_removed").length;

  const recentActivity = [...history].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  const getIcon = (type: string) => {
    switch(type) {
      case 'privacy': return <Shield className="w-5 h-5 text-primary" />;
      case 'encoded': return <Code className="w-5 h-5 text-secondary" />;
      case 'decoded': return <Unlock className="w-5 h-5 text-accent" />;
      case 'url_shortened': return <LinkIcon className="w-5 h-5 text-primary" />;
      case 'password_removed': return <ShieldOff className="w-5 h-5 text-accent" />;
      default: return <History className="w-5 h-5" />;
    }
  };

  const statCards = [
    { title: "Total Cleaned", count: privacyCount, icon: Shield, color: "text-primary", bg: "bg-primary/10", nav: "privacy" },
    { title: "Total Encoded", count: encodedCount, icon: Code, color: "text-secondary", bg: "bg-secondary/10", nav: "encode" },
    { title: "Total Decoded", count: decodedCount, icon: Unlock, color: "text-accent", bg: "bg-accent/10", nav: "decode" },
    { title: "URLs Shortened", count: urlsCount, icon: LinkIcon, color: "text-primary", bg: "bg-primary/10", nav: "url-shortener" },
    { title: "Docs Unlocked", count: unlockedCount, icon: ShieldOff, color: "text-accent", bg: "bg-accent/10", nav: "password-remover" },
  ];

  return (
    <div className="space-y-8">
      <GlassCard className="p-8 relative overflow-hidden bg-gradient-to-r from-primary/20 via-background to-secondary/10 border-primary/20">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold font-display mb-2">Welcome to PrivacyTools</h2>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Your all-in-one suite for local data privacy, encoding, decoding, and URL management. Everything happens directly in your browser.
          </p>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
          <Shield className="w-48 h-48" />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard className="p-6 hover:border-primary/50 transition-colors group cursor-pointer" onClick={() => navigate(stat.nav)}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-4xl font-bold font-display tracking-tight">
                    {stat.count}
                  </h3>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">
                    {stat.title}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <GlassCard className="lg:col-span-2 p-6">
          <h3 className="text-lg font-bold font-display mb-6 flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Recent Activity
          </h3>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground opacity-60">
                No recent activity found.
              </div>
            ) : (
              recentActivity.map((item, i) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-muted/20 border border-border/50"
                >
                  <div className="mt-1">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                        {item.type}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-foreground truncate">{item.inputPreview}</p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-6 bg-gradient-to-b from-background to-muted/20">
            <h3 className="text-lg font-bold font-display mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button className="w-full justify-start gap-3" variant="outline" onClick={() => navigate('privacy')}>
                <Shield className="w-4 h-4 text-primary" /> New Privacy Scan
              </Button>
              <Button className="w-full justify-start gap-3" variant="outline" onClick={() => navigate('encode')}>
                <Code className="w-4 h-4 text-secondary" /> Encode File
              </Button>
              <Button className="w-full justify-start gap-3" variant="outline" onClick={() => navigate('url-shortener')}>
                <LinkIcon className="w-4 h-4 text-accent" /> Shorten URL
              </Button>
              <Button className="w-full justify-start gap-3" variant="outline" onClick={() => navigate('password-remover')}>
                <ShieldOff className="w-4 h-4 text-accent" /> Remove Password
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
