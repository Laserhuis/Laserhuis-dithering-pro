import { useState, useRef, useCallback, useEffect } from "react";

interface ImageUploadProps {
  onImageLoaded: (img: HTMLImageElement, file: File) => void;
  className?: string;
}

const ImageUpload = ({ onImageLoaded, className = "" }: ImageUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setPreview(url);
      const img = new Image();
      img.onload = () => onImageLoaded(img, file);
      img.src = url;
    };
    reader.readAsDataURL(file);
  }, [onImageLoaded]);

  // Paste an image from the clipboard (Ctrl+V / Cmd+V), e.g. a screenshot.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        handleFile(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div
      className={`relative rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
        isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      } ${className}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/bmp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0]);
          e.target.value = ""; // allow picking the same file again
        }}
      />
      {preview ? (
        <div className="p-4">
          <img src={preview} alt="Uploaded" className="max-h-64 mx-auto rounded-lg object-contain" />
          <p className="text-center text-xs text-muted-foreground mt-2">Click or drag to replace</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            Drop your image here or click to upload
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP, BMP, SVG — No size limit
          </p>
          <p className="text-[11px] text-muted-foreground/80 mt-1">
            Tip: paste a screenshot with Ctrl+V
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
