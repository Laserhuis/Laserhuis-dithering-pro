import { useState, useRef, useEffect, useCallback } from "react";
import { Type, Trash2, RotateCw } from "lucide-react";

export interface TextLayer {
  id: string;
  text: string;
  x: number; // percentage
  y: number;
  fontSize: number;
  fontFamily: string;
  color: "black" | "white";
  bold: boolean;
  rotation: number; // degrees
}

const GOOGLE_FONTS = [
  "Arial", "Roboto", "Open Sans", "Lato", "Montserrat", "Oswald",
  "Playfair Display", "Merriweather", "Bebas Neue", "Raleway",
  "Poppins", "Inter", "Source Sans 3", "Noto Sans",
  // Handwriting & Script
  "Dancing Script", "Pacifico", "Caveat", "Satisfy", "Great Vibes",
  "Lobster", "Sacramento", "Kaushan Script", "Permanent Marker", "Indie Flower",
  // Display & Decorative
  "Anton", "Righteous", "Archivo Black", "Alfa Slab One", "Russo One",
  // Serif
  "Lora", "PT Serif", "Libre Baskerville", "Cormorant Garamond",
  // Mono
  "Fira Code", "JetBrains Mono", "Source Code Pro",
];

// Load Google Font
function loadFont(family: string) {
  if (family === "Arial") return;
  const id = `gfont-${family.replace(/\s/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;700&display=swap`;
  document.head.appendChild(link);
}

// Preload all fonts for preview
const fontsPreloaded = new Set<string>();
function preloadAllFonts() {
  GOOGLE_FONTS.forEach(f => {
    if (f === "Arial" || fontsPreloaded.has(f)) return;
    fontsPreloaded.add(f);
    loadFont(f);
  });
}

interface TextOverlayToolProps {
  layers: TextLayer[];
  onChange: (layers: TextLayer[]) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

const TextOverlayTool = ({ layers, onChange, containerRef }: TextOverlayToolProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    preloadAllFonts();
    setTimeout(() => setFontsLoaded(true), 500);
  }, []);

  const addText = () => {
    const id = `text-${Date.now()}`;
    onChange([...layers, { id, text: "Your text", x: 50, y: 50, fontSize: 32, fontFamily: "Arial", color: "white", bold: false, rotation: 0 }]);
    setSelectedId(id);
  };

  const updateLayer = (id: string, updates: Partial<TextLayer>) => {
    onChange(layers.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const deleteLayer = (id: string) => {
    onChange(layers.filter(l => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const selected = layers.find(l => l.id === selectedId);

  // Load fonts for all layers
  useEffect(() => {
    layers.forEach(l => loadFont(l.fontFamily));
  }, [layers]);

  return (
    <div className="space-y-2">
      <button onClick={addText} className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors">
        <Type className="h-3.5 w-3.5" /> Add Text
      </button>

      {layers.map(l => (
        <div key={l.id}
          className={`rounded-lg border p-2 text-xs cursor-pointer transition-colors ${selectedId === l.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}
          onClick={() => setSelectedId(l.id)}>
          <div className="flex justify-between items-center">
            <span className="truncate text-foreground font-medium">{l.text || "Empty"}</span>
            <button onClick={e => { e.stopPropagation(); deleteLayer(l.id); }} className="text-destructive hover:opacity-70 p-0.5"><Trash2 className="h-3 w-3" /></button>
          </div>
        </div>
      ))}

      {selected && (
        <div className="rounded-lg border border-primary/30 bg-card p-3 space-y-2">
          <div>
            <label className="text-[10px] text-muted-foreground">Text</label>
            <input type="text" value={selected.text} onChange={e => updateLayer(selected.id, { text: e.target.value })}
              className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted-foreground">Font</label>
              <select value={selected.fontFamily} onChange={e => { loadFont(e.target.value); updateLayer(selected.id, { fontFamily: e.target.value }); }}
                className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                {GOOGLE_FONTS.map(f => <option key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground">Size</label>
              <input type="number" value={selected.fontSize} min={8} max={200}
                onChange={e => updateLayer(selected.id, { fontSize: parseInt(e.target.value) || 16 })}
                className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground flex items-center gap-1"><RotateCw className="h-2.5 w-2.5" /> Rotation (°)</label>
            <input type="range" min={-180} max={180} step={1} value={selected.rotation}
              onChange={e => updateLayer(selected.id, { rotation: parseInt(e.target.value) })}
              className="w-full accent-primary h-1.5" />
            <div className="flex justify-between text-[9px] text-muted-foreground">
              <span>-180°</span>
              <span className="font-medium text-foreground">{selected.rotation}°</span>
              <span>180°</span>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <label className="flex items-center gap-1 text-xs text-foreground cursor-pointer">
              <input type="checkbox" checked={selected.bold} onChange={e => updateLayer(selected.id, { bold: e.target.checked })} className="accent-primary" />
              Bold
            </label>
            <div className="flex gap-1">
              {(["black", "white"] as const).map(c => (
                <button key={c} onClick={() => updateLayer(selected.id, { color: c })}
                  className={`w-6 h-6 rounded border-2 transition-colors ${selected.color === c ? "border-primary" : "border-border"}`}
                  style={{ background: c === "white" ? "#fff" : "#000" }} />
              ))}
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">💡 Drag text directly on the preview image to reposition it.</p>
        </div>
      )}
    </div>
  );
};

export default TextOverlayTool;

// Draggable text layer component for use in preview areas
// imageWidth = full export canvas width; the component auto-computes scale from container
export function DraggableTextLayer({
  layer,
  containerRef,
  onUpdate,
  onSelect,
  isSelected,
  imageWidth,
}: {
  layer: TextLayer;
  containerRef: React.RefObject<HTMLDivElement>;
  onUpdate: (id: string, updates: Partial<TextLayer>) => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
  imageWidth?: number;
}) {
  const [dragging, setDragging] = useState(false);
  const [computedScale, setComputedScale] = useState(0.5);
  const dragStart = useRef({ mx: 0, my: 0, lx: 0, ly: 0 });

  // Auto-compute scale from container width vs image width
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !imageWidth) return;
    const update = () => {
      const cw = container.getBoundingClientRect().width;
      if (cw > 0 && imageWidth > 0) setComputedScale(cw / imageWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => ro.disconnect();
  }, [containerRef, imageWidth]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect(layer.id);
    setDragging(true);
    dragStart.current = { mx: e.clientX, my: e.clientY, lx: layer.x, ly: layer.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const dx = ((e.clientX - dragStart.current.mx) / rect.width) * 100;
    const dy = ((e.clientY - dragStart.current.my) / rect.height) * 100;
    onUpdate(layer.id, {
      x: Math.max(0, Math.min(100, dragStart.current.lx + dx)),
      y: Math.max(0, Math.min(100, dragStart.current.ly + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  return (
    <div
      className={`absolute cursor-move select-none ${isSelected ? "ring-2 ring-primary ring-offset-1 rounded" : ""}`}
      style={{
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        transform: `translate(-50%, -50%) rotate(${layer.rotation || 0}deg)`,
        fontSize: `${layer.fontSize * computedScale}px`,
        fontFamily: `"${layer.fontFamily}", sans-serif`,
        color: layer.color,
        fontWeight: layer.bold ? "bold" : "normal",
        textShadow: layer.color === "white" ? "0 1px 3px rgba(0,0,0,0.7)" : "0 1px 3px rgba(255,255,255,0.7)",
        whiteSpace: "nowrap",
        zIndex: 10,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {layer.text}
    </div>
  );
}

// Render text layers onto a canvas (for baking into export)
export function bakeTextLayers(canvas: HTMLCanvasElement, layers: TextLayer[]): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(canvas, 0, 0);

  for (const l of layers) {
    ctx.save();
    const x = (l.x / 100) * canvas.width;
    const y = (l.y / 100) * canvas.height;
    ctx.translate(x, y);
    if (l.rotation) ctx.rotate((l.rotation * Math.PI) / 180);
    ctx.font = `${l.bold ? "bold " : ""}${l.fontSize}px "${l.fontFamily}", sans-serif`;
    ctx.fillStyle = l.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Add stroke for readability
    ctx.strokeStyle = l.color === "white" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)";
    ctx.lineWidth = l.fontSize / 12;
    ctx.strokeText(l.text, 0, 0);
    ctx.fillText(l.text, 0, 0);
    ctx.restore();
  }
  return out;
}
