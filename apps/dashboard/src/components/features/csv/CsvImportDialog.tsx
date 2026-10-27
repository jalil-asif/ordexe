"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  UploadCloud,
  FileType,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Button } from "@ordexe/ui/components/button";
import { ScrollArea } from "@ordexe/ui/components/scroll-area";
import { CsvImportResult } from "@/services/csv.service";
import { toast } from "sonner";

interface CsvImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  templateFileName: string;
  onDownloadTemplate: () => void;
  onImport: (file: File) => Promise<CsvImportResult>;
  isPending: boolean;
}

export function CsvImportDialog({
  open,
  onOpenChange,
  title,
  description,
  templateFileName,
  onDownloadTemplate,
  onImport,
  isPending,
}: CsvImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setResult(null);
      setErrorMsg(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => {
      const message =
        rejections[0]?.errors[0]?.message ||
        "Invalid file. Please upload a CSV file under 5MB.";
      toast.error(message);
    },
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
      "text/plain": [".csv"],
    },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
    multiple: false,
  });

  const handleImport = async () => {
    if (!file) return;
    try {
      const res = await onImport(file);
      setResult(res);
      if (res.success) {
        toast.success(`Successfully imported ${res.imported} records`);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during import.";
      setErrorMsg(message);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setErrorMsg(null);
  };

  const handleClose = () => {
    if (isPending) return;
    onOpenChange(false);
    setTimeout(handleReset, 300); // reset after animation
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {!result && !errorMsg && (
          <div className="mt-4 flex flex-col gap-4">
            {!file ? (
              <div
                {...getRootProps()}
                className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-colors ${
                  isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                }`}
              >
                <input {...getInputProps()} />
                <UploadCloud className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm font-medium text-center">
                  Drag & drop your CSV file here
                </p>
                <p className="text-xs text-muted-foreground mt-1 text-center">
                  or click to select a file
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/50">
                <FileType className="h-8 w-8 text-primary" />
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleReset}
                  disabled={isPending}
                >
                  <XCircle className="h-5 w-5 text-muted-foreground" />
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between mt-2">
              <Button
                variant="link"
                className="px-0 text-muted-foreground"
                onClick={onDownloadTemplate}
              >
                Download {templateFileName}
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button onClick={handleImport} disabled={!file || isPending}>
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Import
                </Button>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex flex-col gap-4 items-center justify-center py-6">
            <XCircle className="h-12 w-12 text-destructive mb-2" />
            <p className="text-sm font-medium text-destructive text-center">
              Import Failed
            </p>
            <p className="text-sm text-muted-foreground text-center">
              {errorMsg}
            </p>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={handleReset}>
                Try Again
              </Button>
              <Button onClick={handleClose}>Close</Button>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-4 flex flex-col gap-4">
            {result.success ? (
              <div className="flex flex-col items-center justify-center py-6">
                <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg font-semibold">Import Successful</h3>
                <p className="text-sm text-muted-foreground text-center mt-2">
                  Imported {result.imported} records successfully.
                  {result.skipped > 0 && ` Skipped ${result.skipped} records.`}
                </p>
                <Button onClick={handleClose} className="mt-6">
                  Done
                </Button>
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="flex items-center gap-2 text-destructive mb-4">
                  <AlertCircle className="h-5 w-5" />
                  <h3 className="text-base font-semibold">
                    Validation Errors Found
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Please fix the following errors in your CSV file and try
                  again. No data was imported.
                </p>

                <ScrollArea className="h-62.5 w-full rounded-md border p-4">
                  <div className="space-y-4">
                    {result.errors.map((error, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-1 text-sm border-b pb-2 last:border-0"
                      >
                        <span className="font-medium">
                          Row {error.row}
                          {error.field ? ` • ${error.field}` : ""}
                        </span>
                        <span className="text-muted-foreground">
                          {error.message}
                        </span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={handleReset}>
                    Upload Fixed File
                  </Button>
                  <Button onClick={handleClose}>Close</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
