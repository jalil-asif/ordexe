"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileType, XCircle, AlertCircle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Button } from "@ordexe/ui/components/button";
import { useUploadCsvImport } from "@/hooks/use-csv";
import type { CsvImportType } from "@/services/csv.service";
import { toast } from "sonner";

interface CsvImportDialogProps {
  storePublicId: string;
  type: CsvImportType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  templateFileName: string;
  onDownloadTemplate: () => void;
}

/** Uploads a CSV, then opens its page to map the columns and run the import. */
export function CsvImportDialog({
  storePublicId,
  type,
  open,
  onOpenChange,
  title,
  description,
  templateFileName,
  onDownloadTemplate,
}: CsvImportDialogProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const upload = useUploadCsvImport(storePublicId, type);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => {
      const message =
        rejections[0]?.errors[0]?.message ||
        "Invalid file. Please upload a CSV file under 10MB.";
      toast.error(message);
    },
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
      "text/plain": [".csv"],
    },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
    multiple: false,
  });

  const handleReset = () => {
    setFile(null);
    upload.reset();
  };

  const handleClose = () => {
    if (upload.isPending) return;
    onOpenChange(false);
    setTimeout(handleReset, 300); // reset after animation
  };

  const handleUpload = () => {
    if (!file) return;
    upload.mutate(file, {
      onSuccess: (draft) => {
        handleClose();
        router.push(`/admin/stores/${storePublicId}/imports/${draft.publicId}`);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {upload.error && (
          <p className="mt-2 flex items-start gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            {upload.error.message}
          </p>
        )}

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
                disabled={upload.isPending}
              >
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </Button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <Button
              variant="link"
              className="px-0 text-muted-foreground"
              onClick={onDownloadTemplate}
            >
              Download {templateFileName}
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose} disabled={upload.isPending}>
                Cancel
              </Button>
              <Button onClick={handleUpload} disabled={!file || upload.isPending}>
                {upload.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Next
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
