import { useState, useRef, useCallback, useEffect } from "react";
import { Crop, Check, X } from "lucide-react";

interface ImageCropToolProps {
  imageSrc: string;
  onCrop: (croppedImg: HTMLImageElement) => void;
  onCancel: () => void;
}

const ImageCropTool = ({ imageSrc, onCrop, onCancel }: ImageCropToolProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 10, y: 10, w: 80, h: 80 }); // percentages
  const dragStart = useRef({ mx: 0, my: 0, cx: 0, cy: 0, cw: 0, ch: 0 });

  const getMousePercent = (e: React.MouseEvent | MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { px: 0, py: 0 };
    return {
      px: ((e.clientX - rect.left) / rect.width) * 100,
      py: ((e.clientY - rect.top) / rect.height) * 100,
    };
  };

  const handleMouseDown = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(handle);
    const { px, py } = getMousePercent(e);
    dragStart.current = { mx: px, my: py, cx: crop.x, cy: crop.y, cw: crop.w, ch: crop.h };
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const { px, py } = getMousePercent(e);
      const dx = px - dragStart.current.mx;
      const dy = py - dragStart.current.my;
      const { cx, cy, cw, ch } = dragStart.current;

      if (dragging === "move") {
        setCrop({ x: Math.max(0, Math.min(100 - cw, cx + dx)), y: Math.max(0, Math.min(100 - ch, cy + dy)), w: cw, h: ch });
      } else if (dragging === "se") {
        setCrop({ x: cx, y: cy, w: Math.max(5, Math.min(100 - cx, cw + dx)), h: Math.max(5, Math.min(100 - cy, ch + dy)) });
      } else if (dragging === "nw") {
        const nw = Math.max(5, cw - dx);
        const nh = Math.max(5, ch - dy);
        setCrop({ x: cx + cw - nw, y: cy + ch - nh, w: nw, h: nh });
      } else if (dragging === "ne") {
        const nh = Math.max(5, ch - dy);
        setCrop({ x: cx, y: cy + ch - nh, w: Math.max(5, Math.min(100 - cx, cw + dx)), h: nh });
      } else if (dragging === "sw") {
        const nw = Math.max(5, cw - dx);
        setCrop({ x: cx + cw - nw, y: cy, w: nw, h: Math.max(5, Math.min(100 - cy, ch + dy)) });
      }
    };
    const onUp = () => setDragging(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [dragging, crop]);

  const applyCrop = () => {
    const img = imgRef.current;
    if (!img) return;
    const sx = (crop.x / 100) * img.naturalWidth;
    const sy = (crop.y / 100) * img.naturalHeight;
    const sw = (crop.w / 100) * img.naturalWidth;
    const sh = (crop.h / 100) * img.naturalHeight;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const newImg = new Image();
    newImg.onload = () => onCrop(newImg);
    newImg.src = canvas.toDataURL("image/png");
  };

  const handleStyle = "absolute w-3 h-3 bg-primary border-2 border-primary-foreground rounded-sm cursor-pointer z-20";

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="relative select-none rounded-lg overflow-hidden border border-border">
        <img ref={imgRef} src={imageSrc} alt="Crop" className="w-full h-auto block" draggable={false} />
        {/* Overlay */}
        <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.5)", clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${crop.x}% ${crop.y}%, ${crop.x}% ${crop.y + crop.h}%, ${crop.x + crop.w}% ${crop.y + crop.h}%, ${crop.x + crop.w}% ${crop.y}%, ${crop.x}% ${crop.y}%)` }} />
        {/* Crop area */}
        <div className="absolute border-2 border-primary cursor-move z-10"
          style={{ left: `${crop.x}%`, top: `${crop.y}%`, width: `${crop.w}%`, height: `${crop.h}%` }}
          onMouseDown={e => handleMouseDown(e, "move")}>
          {/* Grid lines */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute left-1/3 top-0 bottom-0 w-px bg-primary/40" />
            <div className="absolute left-2/3 top-0 bottom-0 w-px bg-primary/40" />
            <div className="absolute top-1/3 left-0 right-0 h-px bg-primary/40" />
            <div className="absolute top-2/3 left-0 right-0 h-px bg-primary/40" />
          </div>
        </div>
        {/* Handles */}
        <div className={handleStyle} style={{ left: `${crop.x}%`, top: `${crop.y}%`, transform: "translate(-50%,-50%)" }} onMouseDown={e => handleMouseDown(e, "nw")} />
        <div className={handleStyle} style={{ left: `${crop.x + crop.w}%`, top: `${crop.y}%`, transform: "translate(-50%,-50%)" }} onMouseDown={e => handleMouseDown(e, "ne")} />
        <div className={handleStyle} style={{ left: `${crop.x}%`, top: `${crop.y + crop.h}%`, transform: "translate(-50%,-50%)" }} onMouseDown={e => handleMouseDown(e, "sw")} />
        <div className={handleStyle} style={{ left: `${crop.x + crop.w}%`, top: `${crop.y + crop.h}%`, transform: "translate(-50%,-50%)" }} onMouseDown={e => handleMouseDown(e, "se")} />
      </div>
      <div className="flex gap-2">
        <button onClick={applyCrop} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Check className="h-3.5 w-3.5" /> Apply Crop
        </button>
        <button onClick={onCancel} className="flex items-center gap-1.5 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors">
          <X className="h-3.5 w-3.5" /> Cancel
        </button>
      </div>
    </div>
  );
};

export default ImageCropTool;
