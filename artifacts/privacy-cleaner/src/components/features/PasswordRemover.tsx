import React, { useState, useRef, useCallback } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-app-state";
import { PDFDocument } from "pdf-lib";
import {
  Upload,
  Download,
  ShieldOff,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Trash2,
} from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type FileStatus = "pending" | "processing" | "done" | "error";

interface FileEntry {
  id: string;
  file: File;
  status: FileStatus;
  error?: string;
  outputBlob?: Blob;
  outputUrl?: string;
}

export function PasswordRemover() {
  const { addEntry } = useHistory();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<FileEntry[]>([]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingAll, setIsProcessingAll] = useState(false);

  const addFiles = (incoming: File[]) => {
    const pdfs = incoming.filter(
      (f) =>
        f.type === "application/pdf" ||
        f.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) return;
    const entries: FileEntry[] = pdfs.map((f) => ({
      id: crypto.randomUUID(),
      file: f,
      status: "pending",
    }));
    setFiles((prev) => [...prev, ...entries]);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) addFiles(Array.from(e.dataTransfer.files));
  };

  const removeEntry = (id: string) => {
    setFiles((prev) => {
      const entry = prev.find((f) => f.id === id);
      if (entry?.outputUrl) URL.revokeObjectURL(entry.outputUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const clearAll = () => {
    files.forEach((f) => { if (f.outputUrl) URL.revokeObjectURL(f.outputUrl); });
    setFiles([]);
  };

  const processOne = useCallback(
    async (entry: FileEntry, pwd: string): Promise<Partial<FileEntry>> => {
      const buf = await entry.file.arrayBuffer();
      try {
        const pdfDoc = await PDFDocument.load(buf, {
          password: pwd,
          updateMetadata: false,
          ignoreEncryption: false,
        });
        const unencrypted = await pdfDoc.save();
        const blob = new Blob([unencrypted], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        return { status: "done", outputBlob: blob, outputUrl: url };
      } catch (err: any) {
        const msg = String(err?.message ?? err);
        if (
          msg.toLowerCase().includes("password") ||
          msg.toLowerCase().includes("encrypt") ||
          msg.toLowerCase().includes("decrypt") ||
          msg.toLowerCase().includes("incorrect")
        ) {
          return { status: "error", error: "Incorrect password or file is not encrypted." };
        }
        // If pdf-lib can't parse (already unencrypted or malformed) just pass through
        if (msg.toLowerCase().includes("parse") || msg.toLowerCase().includes("invalid")) {
          const blob = new Blob([buf], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          return { status: "done", outputBlob: blob, outputUrl: url, error: "File may already be unprotected." };
        }
        return { status: "error", error: msg.substring(0, 120) };
      }
    },
    []
  );

  const handleProcessAll = async () => {
    if (!password.trim()) return;
    setIsProcessingAll(true);

    const pending = files.filter((f) => f.status === "pending");

    for (const entry of pending) {
      // Mark as processing
      setFiles((prev) =>
        prev.map((f) => (f.id === entry.id ? { ...f, status: "processing" } : f))
      );

      const result = await processOne(entry, password);

      setFiles((prev) =>
        prev.map((f) => (f.id === entry.id ? { ...f, ...result } : f))
      );

      if (result.status === "done") {
        addEntry({
          type: "password_removed",
          inputPreview: entry.file.name,
          outputPreview: `Unlocked: ${entry.file.name}`,
          meta: { mime: entry.file.type, size: entry.file.size },
        });
      }
    }

    setIsProcessingAll(false);
  };

  const downloadOne = (entry: FileEntry) => {
    if (!entry.outputUrl) return;
    const a = document.createElement("a");
    a.href = entry.outputUrl;
    a.download = `unlocked-${entry.file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAll = () => {
    files.filter((f) => f.status === "done").forEach((f) => downloadOne(f));
  };

  const doneCount = files.filter((f) => f.status === "done").length;
  const errorCount = files.filter((f) => f.status === "error").length;
  const pendingCount = files.filter((f) => f.status === "pending").length;
  const processingCount = files.filter((f) => f.status === "processing").length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Card */}
      <GlassCard className="p-6 border-accent/20 bg-gradient-to-r from-background to-accent/5">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-accent/10">
            <ShieldOff className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display">PDF Password Remover</h2>
            <p className="text-sm text-muted-foreground">
              Upload one or multiple PDFs, enter the password, and download the unlocked files.
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground/70 mt-2 bg-muted/20 border border-border/50 rounded-lg px-3 py-2">
          🔒 Everything runs locally in your browser. Your files and password are never sent to any server.
        </p>
      </GlassCard>

      {/* Drop Zone */}
      <GlassCard
        className={`p-10 border-2 border-dashed transition-all duration-300 cursor-pointer ${
          isDragging
            ? "border-accent bg-accent/10 scale-[1.01]"
            : "border-border hover:border-accent/50 hover:bg-accent/5"
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,application/pdf"
          multiple
          onChange={onFileChange}
        />
        <div className="flex flex-col items-center text-center gap-3">
          <motion.div
            animate={{ scale: isDragging ? 1.15 : 1 }}
            className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center"
          >
            <Upload className="w-8 h-8 text-accent" />
          </motion.div>
          <div>
            <h3 className="text-base font-bold font-display">Drop PDF files here or click to browse</h3>
            <p className="text-sm text-muted-foreground mt-1">Multiple files supported — all processed with the same password</p>
          </div>
        </div>
      </GlassCard>

      {/* File Queue */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Password Input */}
            <GlassCard className="p-5 space-y-4">
              <label className="block text-sm font-medium font-display uppercase tracking-wider text-muted-foreground">
                Document Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter the password for these PDFs…"
                  className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all"
                  onKeyDown={(e) => { if (e.key === "Enter" && password && pendingCount > 0) handleProcessAll(); }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleProcessAll}
                  disabled={!password.trim() || pendingCount === 0 || isProcessingAll}
                  className="flex-1 bg-gradient-to-r from-accent to-primary text-white border-0 hover:opacity-90 font-display tracking-widest"
                >
                  {isProcessingAll ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing…</>
                  ) : (
                    <><Unlock className="w-4 h-4 mr-2" /> REMOVE PASSWORD ({pendingCount} file{pendingCount !== 1 ? "s" : ""})</>
                  )}
                </Button>
                {doneCount > 0 && (
                  <Button onClick={downloadAll} variant="outline" className="gap-2 border-primary/40 text-primary">
                    <Download className="w-4 h-4" /> Download All ({doneCount})
                  </Button>
                )}
              </div>
            </GlassCard>

            {/* Stats bar */}
            {(doneCount > 0 || errorCount > 0 || processingCount > 0) && (
              <div className="flex gap-4 text-sm px-1">
                {doneCount > 0 && <span className="text-primary font-medium"><CheckCircle2 className="inline w-4 h-4 mr-1" />{doneCount} unlocked</span>}
                {errorCount > 0 && <span className="text-destructive font-medium"><AlertCircle className="inline w-4 h-4 mr-1" />{errorCount} failed</span>}
                {processingCount > 0 && <span className="text-accent font-medium"><Loader2 className="inline w-4 h-4 mr-1 animate-spin" />{processingCount} processing</span>}
              </div>
            )}

            {/* File List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">{files.length} file{files.length !== 1 ? "s" : ""} queued</span>
                <Button variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground hover:text-destructive h-7 gap-1.5 text-xs">
                  <Trash2 className="w-3.5 h-3.5" /> Clear all
                </Button>
              </div>

              <AnimatePresence>
                {files.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <GlassCard className={`p-4 flex items-center gap-4 transition-colors ${
                      entry.status === "done" ? "border-primary/30 bg-primary/5" :
                      entry.status === "error" ? "border-destructive/30 bg-destructive/5" :
                      entry.status === "processing" ? "border-accent/30 bg-accent/5" :
                      ""
                    }`}>
                      {/* File icon */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        entry.status === "done" ? "bg-primary/20" :
                        entry.status === "error" ? "bg-destructive/20" :
                        entry.status === "processing" ? "bg-accent/20" :
                        "bg-muted/40"
                      }`}>
                        {entry.status === "pending" && <Lock className="w-5 h-5 text-muted-foreground" />}
                        {entry.status === "processing" && <Loader2 className="w-5 h-5 text-accent animate-spin" />}
                        {entry.status === "done" && <Unlock className="w-5 h-5 text-primary" />}
                        {entry.status === "error" && <AlertCircle className="w-5 h-5 text-destructive" />}
                      </div>

                      {/* File info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{entry.file.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatBytes(entry.file.size)}
                          {entry.status === "done" && !entry.error && (
                            <span className="ml-2 text-primary">✓ Password removed</span>
                          )}
                          {entry.status === "done" && entry.error && (
                            <span className="ml-2 text-yellow-500">⚠ {entry.error}</span>
                          )}
                          {entry.status === "error" && (
                            <span className="ml-2 text-destructive">{entry.error}</span>
                          )}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {entry.status === "done" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadOne(entry)}
                            className="h-8 gap-1.5 text-xs text-primary hover:text-primary"
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </Button>
                        )}
                        <button
                          onClick={() => removeEntry(entry.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state hint */}
      {files.length === 0 && (
        <div className="text-center text-muted-foreground/50 text-sm py-4">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
          No files added yet. Drop PDF files above to get started.
        </div>
      )}
    </div>
  );
}
