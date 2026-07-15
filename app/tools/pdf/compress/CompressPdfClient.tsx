"use client";

import React, { useState } from "react";
import { UploadCard } from "@/components/pdf-tools/UploadCard";
import { ProcessingScreen } from "@/components/pdf-tools/ProcessingScreen";
import { SuccessScreen } from "@/components/pdf-tools/SuccessScreen";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export function CompressPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [newSize, setNewSize] = useState<number>(0);
  
  const [level, setLevel] = useState<"low" | "medium" | "high">("medium");
  
  const handleCompress = async () => {
    if (!file) {
      toast.error("Please select a PDF file first.");
      return;
    }

    setIsProcessing(true);
    setOriginalSize(file.size);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("level", level);

      const response = await fetch("/api/pdf/compress", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to compress PDF");
      }

      const blob = await response.blob();
      setNewSize(blob.size);
      
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      
      toast.success("PDF compressed successfully!");
    } catch (error: unknown) {
      console.error("Compress error:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while compressing the PDF.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setDownloadUrl(null);
    setIsProcessing(false);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (downloadUrl) {
    const savings = Math.max(0, 100 - (newSize / originalSize) * 100).toFixed(1);
    return (
      <div className="space-y-6">
        <SuccessScreen 
          downloadUrl={downloadUrl} 
          filename="compressed_document.pdf" 
          onReset={handleReset} 
        />
        <div className="flex justify-center max-w-2xl mx-auto">
          <div className="bg-primary/5 border border-primary/20 text-primary-foreground p-4 rounded-xl flex items-center justify-between w-full max-w-md">
             <div className="text-center w-full">
               <p className="text-sm text-foreground/70">Original: {formatSize(originalSize)}</p>
               <p className="text-sm text-foreground/70">Compressed: {formatSize(newSize)}</p>
               <p className="text-lg font-bold text-primary mt-2">Saved {savings}%</p>
             </div>
          </div>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return <ProcessingScreen statusText="Compressing your PDF..." />;
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <UploadCard
        accept={{ "application/pdf": [".pdf"] }}
        maxFiles={1}
        maxSizeInMB={100}
        onFilesSelected={(files) => setFile(files[0] || null)}
        title="Upload PDF to Compress"
        description="Drag & drop your PDF file, or click to browse"
      />
      
      {file && (
        <div className="bg-muted/30 p-6 rounded-xl border space-y-6 animate-in fade-in zoom-in duration-300">
          <h3 className="font-semibold text-lg">Compression Level</h3>
          
          <RadioGroup value={level} onValueChange={(v: any) => setLevel(v)} className="space-y-4">
            <div className="flex items-start space-x-3">
              <RadioGroupItem value="low" id="low" className="mt-1" />
              <div className="space-y-1">
                <Label htmlFor="low" className="text-base font-medium cursor-pointer">
                  Less Compression
                </Label>
                <p className="text-sm text-muted-foreground">
                  High quality, less compression. Best for printing.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <RadioGroupItem value="medium" id="medium" className="mt-1" />
              <div className="space-y-1">
                <Label htmlFor="medium" className="text-base font-medium cursor-pointer">
                  Recommended Compression
                </Label>
                <p className="text-sm text-muted-foreground">
                  Good quality, good compression. Best for most uses.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <RadioGroupItem value="high" id="high" className="mt-1" />
              <div className="space-y-1">
                <Label htmlFor="high" className="text-base font-medium cursor-pointer">
                  Extreme Compression
                </Label>
                <p className="text-sm text-muted-foreground">
                  Lowest quality, maximum compression. Best for email or web.
                </p>
              </div>
            </div>
          </RadioGroup>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleCompress}
              className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Compress PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
