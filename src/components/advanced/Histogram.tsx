import { getHistogram } from "@/lib/imageProcessing";
import { useEffect, useRef } from "react";

interface HistogramProps {
  imageData: ImageData | null;
  className?: string;
}

const Histogram = ({ imageData, className }: HistogramProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!imageData || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const histogram = getHistogram(imageData);
    const max = Math.max(...histogram);

    // Background
    ctx.fillStyle = "hsl(210 50% 12%)";
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "hsl(210 30% 20%)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 5; i++) {
      const y = (h / 5) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Histogram bars
    const barWidth = w / 256;
    for (let i = 0; i < 256; i++) {
      const barHeight = (histogram[i] / max) * h;
      const x = i * barWidth;
      
      // Gradient from shadow to highlight color
      const t = i / 255;
      const r = Math.round(40 + t * 60);
      const g = Math.round(180 + t * 75);
      const b = Math.round(200 + t * 55);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, h - barHeight, barWidth + 0.5, barHeight);
    }

    // Border
    ctx.strokeStyle = "hsl(210 30% 25%)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);
  }, [imageData]);

  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground mb-1">Histogram</p>
      <canvas ref={canvasRef} width={256} height={64} className="w-full rounded border border-border" />
    </div>
  );
};

export default Histogram;
