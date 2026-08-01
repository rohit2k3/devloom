"use client";

import React, { useCallback, useState } from "react";
import { UploadCard } from "@/components/pdf-tools/UploadCard";
import { ProcessingScreen } from "@/components/pdf-tools/ProcessingScreen";
import { SuccessScreen } from "@/components/pdf-tools/SuccessScreen";
import { toast } from "sonner";
import { PdfEditor } from "./components/PdfEditor";
import {
  clearPageCache,
  getPageTextItems,
  loadPdf,
  renderPageImage,
} from "./lib/render";

export function EditPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [pdf, setPdf] = useState<Awaited<ReturnType<typeof loadPdf>> | null>(
    null
  );
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState("edited.pdf");

  const handleFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;

    clearPageCache();
    setFile(selected);
    setLoading(true);
    try {
      const loaded = await loadPdf(selected);
      setPdf(loaded);
    } catch (err) {
      console.error("PDF open error:", err);
      toast.error(
        "Failed to open the PDF. It may be corrupted or password-protected."
      );
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const getPageImage = useCallback(
    (index: number) =>
      pdf ? renderPageImage(pdf.doc, index) : Promise.reject(new Error("PDF not loaded")),
    [pdf]
  );

  const getPageText = useCallback(
    (index: number) =>
      pdf ? getPageTextItems(pdf.doc, index) : Promise.resolve([]),
    [pdf]
  );

  const handleDone = (url: string, filename: string) => {
    setDownloadUrl(url);
    setDownloadFilename(filename);
  };

  const handleReset = () => {
    clearPageCache();
    setFile(null);
    setPdf(null);
    setDownloadUrl(null);
    setDownloadFilename("edited.pdf");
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

  if (loading) {
    return <ProcessingScreen statusText="Opening your PDF..." />;
  }

  if (pdf && file) {
    return (
      <div className="rounded-2xl border bg-card text-card-foreground shadow-lg overflow-hidden">
        <PdfEditor
          file={file}
          pageCount={pdf.pageCount}
          dims={pdf.dims}
          getPageImage={getPageImage}
          getPageTextItems={getPageText}
          onDone={handleDone}
          onReplace={handleReset}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <UploadCard
        accept={{ "application/pdf": [".pdf"] }}
        maxFiles={1}
        maxSizeInMB={50}
        onFilesSelected={(files) => {
          void handleFiles(files);
        }}
        title="Upload PDF to Edit"
        description="Drag & drop your PDF file, or click to browse"
      />
    </div>
  );
}
