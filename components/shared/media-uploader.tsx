"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Video, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/auth/supabase-browser";
import { compressImage } from "@/lib/utils/image-compression";
import { MEDIA_BUCKET } from "@/lib/storage/constants";

export type RequestUploadUrl = (
  file: File
) => Promise<
  | { success: true; path: string; token: string; publicUrl: string }
  | { success: false; error: string }
>;

export function MediaUploader({
  kind,
  value,
  onChange,
  requestUploadUrl,
  className,
}: {
  kind: "photo" | "video" | "logo";
  value: string;
  onChange: (url: string) => void;
  requestUploadUrl: RequestUploadUrl;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const isVideo = kind === "video";

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    setUploading(true);
    try {
      const toUpload = kind === "photo" || kind === "logo" ? await compressImage(file) : file;
      const result = await requestUploadUrl(toUpload);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.storage
        .from(MEDIA_BUCKET)
        .uploadToSignedUrl(result.path, result.token, toUpload);
      if (error) {
        toast.error(`Upload failed: ${error.message}`);
        return;
      }
      onChange(result.publicUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  if (value) {
    return (
      <div className={cn("relative overflow-hidden rounded-lg border border-neutral-200", className)}>
        {isVideo ? (
          <video src={value} controls className="max-h-64 w-full bg-black" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Uploaded media" className="max-h-64 w-full object-cover" />
        )}
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          aria-label="Remove"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-neutral-300 bg-secondary/40 px-4 py-8 text-center transition-colors hover:border-primary/50",
        dragOver && "border-primary bg-primary/5",
        className
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={isVideo ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/gif"}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {uploading ? (
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      ) : isVideo ? (
        <Video className="h-6 w-6 text-muted-foreground" />
      ) : (
        <ImagePlus className="h-6 w-6 text-muted-foreground" />
      )}
      <p className="text-sm text-muted-foreground">
        {uploading ? "Uploading…" : `Drag & drop or tap to upload a ${isVideo ? "video" : "photo"}`}
      </p>
      <p className="text-xs text-muted-foreground">{isVideo ? "MP4, WebM up to 50MB" : "JPG, PNG, WebP up to 5MB"}</p>
    </div>
  );
}
