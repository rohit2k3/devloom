"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProcessingScreenProps {
  statusText?: string;
  className?: string;
}

export function ProcessingScreen({
  statusText = "Processing your files...",
  className,
}: ProcessingScreenProps) {
  const [progress, setProgress] = useState(0);

  // Simulated progress for visual feedback
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95; // Stop at 95% until actually done
        return prev + Math.random() * 5;
      });
    }, 500);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className={cn("w-full max-w-2xl mx-auto flex flex-col items-center justify-center p-12 text-center", className)}>
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full blur-xl bg-primary/20 animate-pulse"></div>
        <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
      </div>
      
      <h3 className="text-2xl font-semibold mb-3">{statusText}</h3>
      <p className="text-muted-foreground text-sm max-w-sm mb-8">
        Please wait while we process your request. This may take a few moments depending on the file size.
      </p>

      <div className="w-full max-w-md bg-secondary rounded-full h-2 overflow-hidden">
        <div 
          className="bg-primary h-full transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}
