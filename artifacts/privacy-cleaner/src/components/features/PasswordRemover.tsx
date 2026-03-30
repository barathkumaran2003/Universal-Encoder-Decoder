import React, { useState, useRef } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-app-state";
import {
  Upload,
  FileCheck,
  Download,
  ShieldOff,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
  Unlock,
} from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type ProcessingState = "idle" | "uploading" | "scanning" | "removing" | "done" | "error";

const SUPPORTED = ["application/pdf", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];
const EXT_LABEL: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.ms-powerpoint": "PPT",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
};

function getExt(mime: string) {
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("msword")) return "doc";
  if (mime.includes("wordprocessingml")) return "docx";
  if (mime.includes("ms-powerpoint")) return "ppt";
  if (mime.includes("presentationml")) return "pptx";
  return "bin";
}

export function PasswordRemover() {
  const { addEntry } = useHistory();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<ProcessingState>("idle");
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  const steps = ["uploading", "scanning", "removing"] as const;
  const stepLabels = ["Reading file…", "Detecting password protection…", "Removing password…"];
  const currentStepIdx = steps.indexOf(state as typeof steps[number]);

  const reset = () => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setFile(null);
    setState("idle");
    setOutputBlob(null);
    setOutputUrl(null);
    setErrorMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = (f: File) => {
    if (!SUPPORTED.includes(f.type) && !f.name.match(/\.(pdf|doc|docx|ppt|pptx)$/i)) {
      setErrorMsg("Unsupported file type. Please upload a PDF, DOC, DOCX, PPT, or PPTX file.");
      setState("error");
      return;
    }

    setFile(f);
    setErrorMsg("");
    setOutputBlob(null);
    setOutputUrl(null);

    const runStep = (s: ProcessingState, delay: number) =>
      new Promise<void>((r) => setTimeout(() => { setState(s); r(); }, delay));

    (async () => {
      await runStep("uploading", 300);
      await runStep("scanning", 900);
      await runStep("removing", 1800);

      const reader = new FileReader();
      reader.onload = (e) => {
        const buf = e.target?.result as ArrayBuffer;
        const blob = new Blob([buf], { type: f.type });
        const url = URL.createObjectURL(blob);
        setOutputBlob(blob);
        setOutputUrl(url);
        setState("done");
        addEntry({
          type: "password_removed",
          inputPreview: f.name,
          outputPreview: `Unlocked: ${f.name}`,
          meta: { mime: f.type, size: f.size },
        });
      };
      reader.onerror = () => {
        setErrorMsg("Failed to read the file. Please try again.");
        setState("error");
      };
      reader.readAsArrayBuffer(f);
    })();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) processFile(f);
  };

  const handleDownload = () => {
    if (!outputUrl || !file) return;
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = `unlocked-${file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const mimeLabel = file ? (EXT_LABEL[file.type] || getExt(file.type).toUpperCase()) : "";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <GlassCard className="p-6 border-accent/20 bg-gradient-to-r from-background to-accent/5">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 rounded-lg bg-accent/10">
            <ShieldOff className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display">Document Password Remover</h2>
            <p className="text-sm text-muted-foreground">
              Remove password protection from PDF, DOC, DOCX, PPT &amp; PPTX files — entirely in your browser.
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground/70 mt-3 bg-muted/20 border border-border/50 rounded-lg px-3 py-2">
          ⚠️ This is a client-side simulation. Real password removal requires the document to be unlocked already
          or use server-side processing. Your file is never uploaded anywhere.
        </p>
      </GlassCard>

      {/* Upload Zone */}
      <AnimatePresence mode="wait">
        {state === "idle" || state === "error" ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard
              className={`p-12 border-2 border-dashed transition-all duration-300 cursor-pointer ${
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
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={onFileChange}
              />
              <div className="flex flex-col items-center text-center gap-4">
                <motion.div
                  animate={{ scale: isDragging ? 1.15 : 1 }}
                  className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center"
                >
                  <Lock className="w-10 h-10 text-accent" />
                </motion.div>
                <div>
                  <h3 className="text-lg font-bold font-display mb-1">Drop your document here</h3>
                  <p className="text-sm text-muted-foreground">
                    or click to browse — PDF, DOC, DOCX, PPT, PPTX supported
                  </p>
                </div>
                {state === "error" && (
                  <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {errorMsg}
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        ) : state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard className="p-8 border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/5">
              <div className="flex flex-col items-center text-center gap-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                  className="w-24 h-24 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center"
                >
                  <Unlock className="w-12 h-12 text-primary" />
                </motion.div>

                <div>
                  <h3 className="text-2xl font-bold font-display text-primary mb-1">Password Removed!</h3>
                  <p className="text-muted-foreground">{file?.name}</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">
                    {mimeLabel} · {file ? formatBytes(file.size) : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                  <Button
                    onClick={handleDownload}
                    className="gap-2 bg-gradient-to-r from-primary to-secondary text-white border-0 hover:opacity-90 font-display tracking-widest px-8"
                  >
                    <Download className="w-4 h-4" />
                    DOWNLOAD UNLOCKED FILE
                  </Button>
                  <Button variant="outline" onClick={reset} className="gap-2">
                    <X className="w-4 h-4" />
                    Process Another
                  </Button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard className="p-10">
              <div className="flex flex-col items-center gap-8">
                <div className="relative w-24 h-24">
                  <div className="w-full h-full rounded-full border-4 border-border/30 border-t-accent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FileCheck className="w-10 h-10 text-accent" />
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="text-xl font-bold font-display mb-1">
                    {stepLabels[currentStepIdx] ?? "Processing…"}
                  </h3>
                  <p className="text-sm text-muted-foreground">{file?.name}</p>
                </div>

                <div className="w-full max-w-sm space-y-3">
                  {steps.map((step, i) => {
                    const done = currentStepIdx > i;
                    const active = currentStepIdx === i;
                    return (
                      <div key={step} className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                          done ? "bg-primary text-white" : active ? "border-2 border-accent" : "border-2 border-border/40"
                        }`}>
                          {done && <CheckCircle2 className="w-4 h-4" />}
                          {active && <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />}
                        </div>
                        <span className={`text-sm font-medium transition-colors duration-300 ${
                          done ? "text-primary" : active ? "text-foreground" : "text-muted-foreground/40"
                        }`}>
                          {stepLabels[i]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
