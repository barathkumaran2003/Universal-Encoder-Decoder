import React, { useState, useRef } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useHistory } from "@/hooks/use-app-state";
import { Copy, Upload, Type, FileUp, X, CheckCircle2, Download } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Encoder() {
  const { addEntry } = useHistory();
  const [mode, setMode] = useState<"text" | "file">("text");
  const [textInput, setTextInput] = useState("");
  const [fileInput, setFileInput] = useState<File | null>(null);
  const [output, setOutput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextEncode = () => {
    if (!textInput) return;
    try {
      // Handle utf-8 encoding safely
      const encoded = btoa(unescape(encodeURIComponent(textInput)));
      setOutput(encoded);
      addEntry({
        type: "encoded",
        inputPreview: textInput.substring(0, 50),
        outputPreview: encoded.substring(0, 50),
        meta: { type: "text" }
      });
    } catch (e) {
      console.error(e);
      setOutput("Error encoding text.");
    }
  };

  const handleFileEncode = (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setOutput(result);
      setIsProcessing(false);
      addEntry({
        type: "encoded",
        inputPreview: `File: ${file.name} (${formatBytes(file.size)})`,
        outputPreview: result.substring(0, 50),
        meta: { type: "file", mime: file.type }
      });
    };
    reader.onerror = () => {
      setOutput("Error reading file.");
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileInput(file);
      handleFileEncode(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setMode("file");
      const file = e.dataTransfer.files[0];
      setFileInput(file);
      handleFileEncode(file);
    }
  };

  const clearAll = () => {
    setTextInput("");
    setFileInput(null);
    setOutput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `encoded-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4 flex flex-col h-full">
        {/* Mode Selector */}
        <GlassCard className="p-2 flex gap-2">
          <Button 
            variant={mode === "text" ? "default" : "ghost"} 
            className="flex-1"
            onClick={() => { setMode("text"); clearAll(); }}
          >
            <Type className="w-4 h-4 mr-2" /> Text to Base64
          </Button>
          <Button 
            variant={mode === "file" ? "default" : "ghost"} 
            className="flex-1"
            onClick={() => { setMode("file"); clearAll(); }}
          >
            <FileUp className="w-4 h-4 mr-2" /> File to Base64
          </Button>
        </GlassCard>

        {/* Input Area */}
        <GlassCard className="flex-1 p-6 flex flex-col min-h-[300px]">
          {mode === "text" ? (
            <div className="flex flex-col h-full space-y-4">
              <Textarea 
                placeholder="Enter text to encode..."
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  if (e.target.value === "") setOutput("");
                }}
                className="flex-1 bg-transparent border border-border"
              />
              <Button onClick={handleTextEncode} className="w-full font-display tracking-widest bg-gradient-to-r from-primary to-secondary text-white border-0 hover:opacity-90">
                ENCODE TEXT
              </Button>
            </div>
          ) : (
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-colors ${
                fileInput ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-background/50'
              }`}
            >
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef}
                onChange={onFileChange}
              />
              
              <AnimatePresence mode="wait">
                {fileInput ? (
                  <motion.div 
                    key="file"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center flex flex-col items-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground truncate max-w-[200px]">{fileInput.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{formatBytes(fileInput.size)}</p>
                    <Button variant="outline" size="sm" className="mt-6" onClick={() => fileInputRef.current?.click()}>
                      Choose another file
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center flex flex-col items-center cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-foreground">Click or drag file to encode</h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xs text-center">
                      Converts any file (image, audio, pdf) into a Base64 string locally.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </GlassCard>
      </div>

      <div className="space-y-4 flex flex-col h-full">
        {/* Output Header */}
        <GlassCard className="p-4 flex justify-between items-center bg-gradient-to-r from-background to-secondary/10">
          <div className="text-sm font-medium font-display text-muted-foreground uppercase tracking-wider">
            Base64 Output
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {output ? formatBytes(new Blob([output]).size) : '0 Bytes'}
            </span>
            <Button variant="ghost" size="sm" onClick={handleDownload} disabled={!output} className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
              <Download className="w-3.5 h-3.5" /> Download
            </Button>
          </div>
        </GlassCard>

        {/* Output Area */}
        <GlassCard className="flex-1 flex flex-col relative bg-muted/30">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <AnimatePresence>
              {isCopied && (
                <motion.span 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="absolute -top-8 right-0 text-xs text-secondary font-bold bg-secondary/10 px-2 py-1 rounded"
                >
                  Copied!
                </motion.span>
              )}
            </AnimatePresence>
            <Button variant="glass" size="icon" onClick={handleCopy} disabled={!output || isProcessing}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="glass" size="icon" onClick={clearAll} disabled={!output}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex-1 p-6 relative">
             {isProcessing ? (
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
               </div>
             ) : (
              <textarea 
                readOnly
                value={output}
                placeholder="Encoded Base64 string will appear here..."
                className="w-full h-full min-h-[250px] bg-transparent resize-none border-0 focus:ring-0 font-mono text-sm break-all text-muted-foreground"
              />
             )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
