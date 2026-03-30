import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { usePreferences, useTheme, useHistory, useUrlHistory } from "@/hooks/use-app-state";
import { Moon, Sun, Trash2, Download, Upload, Paintbrush, Database, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const COLORS = [
  { name: "Indigo", value: "234 89% 67%", class: "bg-indigo-500" },
  { name: "Cyan", value: "189 94% 43%", class: "bg-cyan-500" },
  { name: "Pink", value: "330 81% 60%", class: "bg-pink-500" },
  { name: "Violet", value: "258 90% 66%", class: "bg-violet-500" },
  { name: "Emerald", value: "158 72% 43%", class: "bg-emerald-500" },
];

export function Settings() {
  const { theme, setTheme } = useTheme();
  const [preferences, setPreferences] = usePreferences();
  const { clearHistory, history } = useHistory();
  const { urlHistory } = useUrlHistory();
  const { toast } = useToast();

  const handleColorChange = (colorValue: string) => {
    setPreferences(prev => ({ ...prev, primaryColor: colorValue }));
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all history and shortened URLs? This cannot be undone.")) {
      clearHistory();
      localStorage.removeItem("url_history");
      window.location.reload();
    }
  };

  const handleExport = () => {
    const data = {
      app_history: history,
      url_history: urlHistory,
      user_preferences: preferences,
      theme_mode: theme
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `privacytools-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Data Exported", description: "Your backup file has been downloaded." });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.app_history) localStorage.setItem("app_history", JSON.stringify(data.app_history));
        if (data.url_history) localStorage.setItem("url_history", JSON.stringify(data.url_history));
        if (data.user_preferences) localStorage.setItem("user_preferences", JSON.stringify(data.user_preferences));
        if (data.theme_mode) localStorage.setItem("theme_mode", JSON.stringify(data.theme_mode));
        
        toast({ title: "Data Imported", description: "App will now reload to apply changes." });
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        toast({ title: "Import Failed", description: "Invalid JSON file.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h2 className="text-3xl font-display font-bold">Settings</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Appearance */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-6 text-xl font-display font-semibold">
            <Paintbrush className="w-5 h-5 text-primary" /> Appearance
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Theme Mode</h4>
                <p className="text-sm text-muted-foreground">Toggle dark and light mode</p>
              </div>
              <Button variant="outline" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
              </Button>
            </div>

            <div>
              <h4 className="font-medium mb-3">Primary Color</h4>
              <div className="flex gap-3">
                {COLORS.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => handleColorChange(color.value)}
                    className={`w-10 h-10 rounded-full transition-transform ${color.class} ${
                      preferences.primaryColor === color.value ? 'ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110' : 'hover:scale-105'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Data Management */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-6 text-xl font-display font-semibold">
            <Database className="w-5 h-5 text-secondary" /> Data Management
          </div>

          <div className="space-y-4">
            <Button variant="outline" className="w-full justify-start gap-3" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export Data Backup (JSON)
            </Button>
            
            <div className="relative">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Upload className="w-4 h-4" /> Import Data Backup
              </Button>
              <input 
                type="file" 
                accept=".json" 
                onChange={handleImport} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <div className="pt-4 mt-4 border-t border-border">
              <Button variant="destructive" className="w-full justify-start gap-3 bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20" onClick={handleClearData}>
                <Trash2 className="w-4 h-4" /> Clear All Local Data
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* About */}
        <GlassCard className="p-6 md:col-span-2">
          <div className="flex items-center gap-2 mb-4 text-xl font-display font-semibold">
            <Info className="w-5 h-5 text-accent" /> About PrivacyTools
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-muted-foreground mb-2">
                PrivacyTools is a completely local-first suite of tools. All data processing, encoding, and storage happens directly in your browser. No data is ever sent to a server.
              </p>
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                v1.0.0
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
