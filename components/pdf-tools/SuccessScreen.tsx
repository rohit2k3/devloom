"use client";

import React from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuccessScreenProps {
  downloadUrl: string;
  filename?: string;
  onReset: () => void;
  className?: string;
}

export function SuccessScreen({
  downloadUrl,
  filename = "processed_file.pdf",
  onReset,
  className,
}: SuccessScreenProps) {
  return (
    <div className={cn("w-full max-w-2xl mx-auto flex flex-col items-center justify-center p-12 text-center", className)}>
      <div className="mb-6 text-emerald-500 animate-in zoom-in duration-500">
        <CheckCircle2 className="w-20 h-20" />
      </div>
      
      <h3 className="text-3xl font-bold mb-3 tracking-tight">Task Complete!</h3>
      <p className="text-muted-foreground text-lg max-w-sm mb-8">
        Your file has been successfully processed and is ready for download.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
        <a
          href={downloadUrl}
          download={filename}
          className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 rounded-lg font-medium transition-colors w-full sm:w-auto justify-center"
        >
          <Download className="w-5 h-5" />
          Download File
        </a>
        
        <button
          onClick={onReset}
          className="flex items-center gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-12 px-6 rounded-lg font-medium transition-colors w-full sm:w-auto justify-center"
        >
          <RotateCcw className="w-5 h-5" />
          Process Another
        </button>
      </div>
    </div>
  );
}
