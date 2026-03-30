import React, { useState, useMemo } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useHistory } from "@/hooks/use-app-state";
import { Copy, Download, Unlock, X, FileQuestion, Image as ImageIcon, Music, Video, FileText } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Decoder() {
  const { addEntry } = useHistory();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Parse input to determine type (raw text, data URL, invalid base64)
  const parsedData = useMemo(() => {
    if (!input.trim()) return null;
    
    setError(null);
    let str = input.trim();
    
    // Check if it's a data URL
    const dataUrlMatch = str.match(/^data:([^;]+);base64,(.+)$/);
    
    if (dataUrlMatch) {
      return {
        type: 'file',
        mime: dataUrlMatch[1],
        base64: dataUrlMatch[2],
        fullUrl: str
      };
    }

    // Attempt to decode as plain text
    try {
      // Basic check if it looks like base64
      if (!/^[a-zA-Z0-9+/]*={0,2}$/.test(str.replace(/\s/g, ''))) {
        throw new Error("Invalid Base64 format");
      }
      
      const decodedText = decodeURIComponent(escape(atob(str)));
      // If it decodes cleanly and contains printable characters
      if (/^[\x20-\x7E\s]*$/.test(decodedText.substring(0, 100))) {
        return {
          type: 'text',
          text: decodedText
        };
      }
      
      // If it decoded but looks like binary, treat as raw binary file
      return {
        type: 'file',
        mime: 'application/octet-stream',
        base64: str,
        fullUrl: `data:application/octet-stream;base64,${str}`
      };

    } catch (e) {
      setError("Input is not valid Base64 encoded data.");
      return null;
    }
  }, [input]);

  const handleDecodeRecord = () => {
    if (!parsedData) return;
    addEntry({
      type: "decoded",
      inputPreview: input.substring(0, 50),
      outputPreview: parsedData.type === 'text' ? parsedData.text.substring(0, 50) : `File: ${parsedData.mime}`,
      meta: { type: parsedData.type }
    });
  };

  const handleCopy = async () => {
    if (parsedData?.type !== 'text') return;
    await navigator.clipboard.writeText(parsedData.text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    handleDecodeRecord();
  };

  const handleDownload = () => {
    if (parsedData?.type !== 'file') return;

    // Guess extension based on mime
    const mime = parsedData.mime.toLowerCase();
    let ext = "bin";
    if (mime.includes("image/png")) ext = "png";
    else if (mime.includes("image/jpeg") || mime.includes("image/jpg")) ext = "jpg";
    else if (mime.includes("image/gif")) ext = "gif";
    else if (mime.includes("image/webp")) ext = "webp";
    else if (mime.includes("image/svg")) ext = "svg";
    else if (mime.includes("audio/mpeg") || mime.includes("audio/mp3")) ext = "mp3";
    else if (mime.includes("audio/wav")) ext = "wav";
    else if (mime.includes("audio/ogg")) ext = "ogg";
    else if (mime.includes("video/mp4")) ext = "mp4";
    else if (mime.includes("video/webm")) ext = "webm";
    else if (mime.includes("pdf")) ext = "pdf";
    else if (mime.includes("text/")) ext = "txt";
    else if (mime.includes("msword") || mime.includes("wordprocessingml")) ext = "docx";

    try {
      // Use Blob + createObjectURL for reliable downloads (avoids data URL length limits)
      const byteChars = atob(parsedData.base64);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNums[i] = byteChars.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNums);
      const blob = new Blob([byteArray], { type: parsedData.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `decoded-file-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: direct data URL
      const a = document.createElement("a");
      a.href = parsedData.fullUrl;
      a.download = `decoded-file-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    handleDecodeRecord();
  };

  const renderFilePreview = () => {
    if (parsedData?.type !== 'file') return null;

    const mime = parsedData.mime.toLowerCase();
    
    if (mime.startsWith('image/')) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4">
          <img src={parsedData.fullUrl} alt="Decoded preview" className="max-w-full max-h-[300px] object-contain rounded-lg shadow-lg" />
        </div>
      );
    }
    
    if (mime.startsWith('audio/')) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8">
          <Music className="w-16 h-16 text-accent mb-6" />
          <audio controls src={parsedData.fullUrl} className="w-full max-w-md" />
        </div>
      );
    }

    if (mime.startsWith('video/')) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4">
          <video controls src={parsedData.fullUrl} className="max-w-full max-h-[300px] rounded-lg shadow-lg" />
        </div>
      );
    }

    // Generic file fallback
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8">
        <FileText className="w-20 h-20 text-muted-foreground mb-4 opacity-50" />
        <h3 className="text-xl font-bold font-display">{mime}</h3>
        <p className="text-muted-foreground mt-2">Cannot preview this file type inline.</p>
        <Button onClick={handleDownload} variant="neon" className="mt-6 border-accent text-accent hover:bg-accent glow-accent">
          DOWNLOAD FILE
        </Button>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4 flex flex-col h-full">
        {/* Input Header */}
        <GlassCard className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm font-medium font-display text-muted-foreground uppercase tracking-wider">
            <Unlock className="w-4 h-4 text-accent" />
            Base64 Input
          </div>
          {input && (
            <Button variant="ghost" size="sm" onClick={() => setInput("")} className="h-8 px-2 text-muted-foreground hover:text-destructive">
              Clear
            </Button>
          )}
        </GlassCard>

        {/* Input Area */}
        <GlassCard className="flex-1 p-6 flex flex-col min-h-[300px]">
          <Textarea 
            placeholder="Paste Base64 string or Data URL here to decode..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={`flex-1 bg-transparent text-sm font-mono break-all ${error ? 'border-destructive focus-visible:ring-destructive' : 'border-border'}`}
          />
          {error && <p className="text-destructive text-sm mt-2">{error}</p>}
        </GlassCard>
      </div>

      <div className="space-y-4 flex flex-col h-full">
        {/* Output Header */}
        <GlassCard className="p-4 flex justify-between items-center bg-gradient-to-l from-background to-accent/10">
          <div className="text-sm font-medium font-display text-muted-foreground uppercase tracking-wider">
            Decoded Result
          </div>
          <div className="flex gap-2">
            {parsedData?.type === 'text' && (
               <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 gap-2 relative">
                 <Copy className="w-4 h-4" /> Copy Text
                 <AnimatePresence>
                   {isCopied && <motion.span initial={{ opacity: 0}} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background flex items-center justify-center text-accent font-bold">Copied!</motion.span>}
                 </AnimatePresence>
               </Button>
            )}
            {parsedData?.type === 'file' && (
               <Button variant="ghost" size="sm" onClick={handleDownload} className="h-8 gap-2 text-accent">
                 <Download className="w-4 h-4" /> Download
               </Button>
            )}
          </div>
        </GlassCard>

        {/* Output Area */}
        <GlassCard className="flex-1 flex flex-col relative bg-muted/20 overflow-hidden min-h-[300px]">
           {!input ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground opacity-50">
               <FileQuestion className="w-16 h-16 mb-4" />
               <p>Awaiting input...</p>
             </div>
           ) : parsedData?.type === 'text' ? (
             <div className="p-6 h-full overflow-y-auto whitespace-pre-wrap font-sans text-base">
               {parsedData.text}
             </div>
           ) : (
             renderFilePreview()
           )}
        </GlassCard>
      </div>
    </div>
  );
}
