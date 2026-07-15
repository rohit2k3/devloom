"use client";

import React, { useState } from "react";
import { UploadCard } from "@/components/pdf-tools/UploadCard";
import { ProcessingScreen } from "@/components/pdf-tools/ProcessingScreen";
import { SuccessScreen } from "@/components/pdf-tools/SuccessScreen";
import { toast } from "sonner";

export function MergePdfClient() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  
  const handleMerge = async () => {
    if (files.length < 2) {
      toast.error("Please select at least 2 PDF files to merge.");
      return;
    }

    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/pdf/merge", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to merge PDFs");
      }

      // Convert response to blob for downloading
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      
      toast.success("PDFs merged successfully!");
    } catch (error: unknown) {
      console.error("Merge error:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred while merging PDFs.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setDownloadUrl(null);
    setIsProcessing(false);
  };

  if (downloadUrl) {
    return (
      <SuccessScreen 
        downloadUrl={downloadUrl} 
        filename="merged_document.pdf" 
        onReset={handleReset} 
      />
    );
  }

  if (isProcessing) {
    return <ProcessingScreen statusText="Merging your PDFs..." />;
  }

  return (
    <div className="space-y-6">
      <UploadCard
        accept={{ "application/pdf": [".pdf"] }}
        maxFiles={20}
        maxSizeInMB={50}
        onFilesSelected={setFiles}
        title="Upload PDFs to Merge"
        description="Drag & drop multiple PDF files, or click to browse"
      />
      
      {files.length > 0 && (
        <div className="flex justify-center mt-6">
          <button
            onClick={handleMerge}
            disabled={files.length < 2}
            className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {files.length < 2 ? "Select more files to merge" : "Merge PDFs Now"}
          </button>
        </div>
      )}
    </div>
  );
}
