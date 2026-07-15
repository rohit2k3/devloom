"use client";

import React, { useState } from "react";
import { UploadCard } from "@/components/pdf-tools/UploadCard";
import { ProcessingScreen } from "@/components/pdf-tools/ProcessingScreen";
import { SuccessScreen } from "@/components/pdf-tools/SuccessScreen";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export function SplitPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState("split_result.zip");
  
  const [mode, setMode] = useState<"extract" | "split_all">("extract");
  const [ranges, setRanges] = useState("");
  
  const handleSplit = async () => {
    if (!file) {
      toast.error("Please select a PDF file first.");
      return;
    }

    if (mode === "extract" && !ranges.trim()) {
      toast.error("Please enter the page ranges to extract.");
      return;
    }

    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mode", mode);
      if (mode === "extract") {
        formData.append("ranges", ranges);
      }

      const response = await fetch("/api/pdf/split", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to split PDF");
      }

      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = mode === "split_all" ? "split_pages.zip" : "extracted_pages.pdf";
      if (contentDisposition && contentDisposition.includes("filename=")) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }
      setDownloadFilename(filename);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      
      toast.success("PDF processed successfully!");
    } catch (error: unknown) {
      console.error("Split error:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while splitting the PDF.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setDownloadUrl(null);
    setIsProcessing(false);
    setRanges("");
  };

  if (downloadUrl) {
    return (
      <SuccessScreen 
        downloadUrl={downloadUrl} 
        filename={downloadFilename} 
        onReset={handleReset} 
      />
    );
  }

  if (isProcessing) {
    return <ProcessingScreen statusText="Splitting your PDF..." />;
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <UploadCard
        accept={{ "application/pdf": [".pdf"] }}
        maxFiles={1}
        maxSizeInMB={50}
        onFilesSelected={(files) => setFile(files[0] || null)}
        title="Upload PDF to Split"
        description="Drag & drop your PDF file, or click to browse"
      />
      
      {file && (
        <div className="bg-muted/30 p-6 rounded-xl border space-y-6 animate-in fade-in zoom-in duration-300">
          <h3 className="font-semibold text-lg">Split Options</h3>
          
          <RadioGroup value={mode} onValueChange={(v: any) => setMode(v)} className="space-y-4">
            <div className="flex items-start space-x-3">
              <RadioGroupItem value="extract" id="extract" className="mt-1" />
              <div className="space-y-1 w-full">
                <Label htmlFor="extract" className="text-base font-medium cursor-pointer">
                  Extract custom pages
                </Label>
                <p className="text-sm text-muted-foreground">
                  Create a single PDF containing only the pages you specify.
                </p>
                {mode === "extract" && (
                  <div className="pt-3 animate-in fade-in slide-in-from-top-2">
                    <Label htmlFor="ranges" className="sr-only">Page Ranges</Label>
                    <Input 
                      id="ranges"
                      placeholder="e.g. 1-5, 8, 11-13" 
                      value={ranges}
                      onChange={(e) => setRanges(e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <RadioGroupItem value="split_all" id="split_all" className="mt-1" />
              <div className="space-y-1">
                <Label htmlFor="split_all" className="text-base font-medium cursor-pointer">
                  Split all pages
                </Label>
                <p className="text-sm text-muted-foreground">
                  Extract every page into a separate PDF file (downloaded as a ZIP).
                </p>
              </div>
            </div>
          </RadioGroup>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleSplit}
              className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Split PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
