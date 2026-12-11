import Layout from "@/components/Layout";
import { Search, Eraser, Palette, Maximize, RotateCcw, Contrast, SlidersHorizontal, Grid3x3 as Grid3X3, Layers, Wand as Wand2, Type, FlipHorizontal, CircleDot, Droplets, Pen, FileCode, Box, Zap, Sparkles, Waves, Target, Eye, Minus, Hash, Image, Flame, Stamp, LayoutGrid, ScanLine, RotateCw, Scan, Cpu, User, Scissors, Lightbulb, Activity, ZapOff, Move } from "lucide-react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { TOOL_CATALOG } from "@/seo/catalog.js";
import { Link } from "react-router-dom";

const ICONS: Record<string, LucideIcon> = {
  "dithering": Grid3X3,
  "atkinson": Grid3X3,
  "jarvis": Grid3X3,
  "stucki": Grid3X3,
  "sierra": Grid3X3,
  "burkes": Grid3X3,
  "riemersma": Zap,
  "blue-noise": Waves,
  "green-noise": Waves,
  "halftone-hex": Hash,
  "bayer-dither": Grid3X3,
  "halftone": CircleDot,
  "halftone-lines": Minus,
  "crosshatch": Hash,
  "spiral": Target,
  "voronoi": CircleDot,
  "threshold": Contrast,
  "stencil": Scissors,
  "stamp-prep": Stamp,
  "morphological": Target,
  "gamma-correct": SlidersHorizontal,
  "curves": Layers,
  "auto-levels": SlidersHorizontal,
  "portrait-optimizer": User,
  "sharpen": Wand2,
  "unsharp-mask": Eye,
  "sketch": Pen,
  "noise-reduction": Waves,
  "grayscale": Palette,
  "high-contrast": Contrast,
  "posterize": Layers,
  "blur": Droplets,
  "vignette": Lightbulb,
  "pixelate": LayoutGrid,
  "line-drawing": Pen,
  "edge-detection": Type,
  "svg-trace": FileCode,
  "svg-stipple": Target,
  "svg-lines-fill": ScanLine,
  "fill-hatch": Hash,
  "spiral-art": Target,
  "concentric-rings": CircleDot,
  "parallel-lines-art": Minus,
  "dot-art": CircleDot,
  "waveform-art": Activity,
  "zigzag-art": Zap,
  "3d-emboss": Box,
  "3d-lithophane": Layers,
  "3d-relief": Sparkles,
  "power-map": Cpu,
  "wood-burn-preview": Flame,
  "upscale": Maximize,
  "rotate-90": RotateCw,
  "rotate-180": RotateCw,
  "rotate-270": RotateCw,
  "flip-h": FlipHorizontal,
  "flip-v": FlipHorizontal,
  "tile-repeat": LayoutGrid,
  "invert": RotateCcw,
  "background-removal": Eraser,
  "dark-bg-removal": ZapOff,
};

const tools = TOOL_CATALOG.map((c) => ({
  ...c,
  items: c.items.map((t) => ({ name: t.name, desc: t.desc, icon: ICONS[t.id], id: t.id })),
}));

const ToolsetPage = () => {
  const [search, setSearch] = useState("");

  const filtered = tools.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const totalTools = tools.reduce((sum, cat) => sum + cat.items.length, 0);

  return (
    <Layout>
      <section className="py-10 section-pattern">
        <div className="container text-center">
          <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2">Image Toolset</h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {totalTools} specialized tools for laser engraving image preparation. Click any tool to start.
          </p>
          <div className="max-w-sm mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search tools..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
      </section>

      <section className="py-8">
        <div className="container max-w-6xl">
          {filtered.map((cat) => (
            <div key={cat.category} className="mb-10">
              <h2 className="text-lg font-bold text-foreground mb-0.5">{cat.category}</h2>
              <p className="text-xs text-muted-foreground mb-4">{cat.desc}</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {cat.items.map((tool) => (
                  <Link key={tool.id} to={`/toolset/${tool.id}`}
                    className="rounded-lg border border-border bg-card p-4 text-left hover:border-primary/40 transition-colors group block">
                    <tool.icon className="h-6 w-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-foreground text-sm mb-0.5">{tool.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{tool.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default ToolsetPage;
