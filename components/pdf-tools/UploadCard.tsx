"use client";

import React, { useCallback, useState } from "react";
import { UploadCloud, File as FileIcon, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadCardProps {
  accept?: Record<string, string[]>;
  maxFiles?: number;
  maxSizeInMB?: number;
  onFilesSelected: (files: File[]) => void;
  title?: string;
  description?: string;
  className?: string;
}

export function UploadCard({
  accept = { "application/pdf": [".pdf"] },
  maxFiles = 1,
  maxSizeInMB = 50,
  onFilesSelected,
  title = "Upload files",
  description = "Drag & drop files here, or click to select files",
  className,
}: UploadCardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const validateFiles = (files: File[]) => {
    if (files.length + selectedFiles.length > maxFiles) {
      setError(`Maximum ${maxFiles} file(s) allowed.`);
      return false;
    }

    for (const file of files) {
      if (file.size > maxSizeInMB * 1024 * 1024) {
        setError(`File ${file.name} exceeds ${maxSizeInMB}MB size limit.`);
        return false;
      }
      
      const acceptedTypes = Object.keys(accept).flatMap(key => accept[key]);
      const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      
      if (!acceptedTypes.includes(fileExt) && !acceptedTypes.includes(".*")) {
        setError(`Invalid file type: ${file.name}. Expected ${acceptedTypes.join(", ")}`);
        return false;
      }
    }
    
    setError(null);
    return true;
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const files = Array.from(e.dataTransfer.files);
        if (validateFiles(files)) {
          const newFiles = [...selectedFiles, ...files];
          setSelectedFiles(newFiles);
          onFilesSelected(newFiles);
        }
      }
    },
    [maxFiles, maxSizeInMB, accept, selectedFiles, onFilesSelected]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      if (validateFiles(files)) {
        const newFiles = [...selectedFiles, ...files];
        setSelectedFiles(newFiles);
        onFilesSelected(newFiles);
      }
    }
  };

  const removeFile = (indexToRemove: number) => {
    const newFiles = selectedFiles.filter((_, index) => index !== indexToRemove);
    setSelectedFiles(newFiles);
    onFilesSelected(newFiles);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const acceptString = Object.keys(accept)
    .map(key => accept[key].join(","))
    .join(",");

  return (
    <div className={cn("w-full max-w-2xl mx-auto", className)}>
      <div
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-colors",
          dragActive
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 bg-muted/50 hover:bg-muted"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple={maxFiles > 1}
          accept={acceptString}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center p-6 text-center">
          <UploadCloud className="w-12 h-12 mb-4 text-muted-foreground" />
          <h3 className="mb-2 text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
             <span className="text-xs bg-secondary px-2 py-1 rounded-md">Max Size: {maxSizeInMB}MB</span>
             <span className="text-xs bg-secondary px-2 py-1 rounded-md">Max Files: {maxFiles}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 mt-4 p-3 text-sm text-destructive bg-destructive/10 rounded-md">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {selectedFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Selected Files ({selectedFiles.length})</h4>
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 bg-background border rounded-lg shadow-sm"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2 bg-primary/10 text-primary rounded-md shrink-0">
                    <FileIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
