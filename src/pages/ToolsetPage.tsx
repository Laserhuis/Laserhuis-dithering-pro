import Layout from "@/components/Layout";
import { Search, Eraser, Palette, Maximize, RotateCcw, Contrast, SlidersHorizontal, Grid3x3 as Grid3X3, Layers, Wand as Wand2, Type, FlipHorizontal, CircleDot, Droplets, Pen, FileCode, Box, Zap, Sparkles, Waves, Target, Eye, Minus, Hash, Image, Flame, Stamp, LayoutGrid, ScanLine, RotateCw, Scan, Cpu, User, Scissors, Lightbulb, Activity, ZapOff, Move } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const tools = [
  { category: "Dithering", desc: "Dithering algorithms optimized for laser engraving on every material type.", items: [
    { name: "Floyd-Steinberg", desc: "Classic error-diffusion, best all-round. Excellent for wood and leather.", icon: Grid3X3, id: "dithering" },
    { name: "Atkinson", desc: "Preserves highlights, ideal for portraits on wood and acrylic.", icon: Grid3X3, id: "atkinson" },
    { name: "Jarvis-Judice-Ninke", desc: "Smooth gradients with wide error distribution. Best for detailed images.", icon: Grid3X3, id: "jarvis" },
    { name: "Stucki", desc: "High-quality error diffusion with smooth tonal transitions.", icon: Grid3X3, id: "stucki" },
    { name: "Sierra", desc: "Fast error diffusion with good detail preservation.", icon: Grid3X3, id: "sierra" },
    { name: "Burkes", desc: "Balanced speed and quality error diffusion.", icon: Grid3X3, id: "burkes" },
    { name: "Riemersma", desc: "Hilbert curve path, unique organic texture without directional bias.", icon: Zap, id: "riemersma" },
    { name: "Blue Noise", desc: "Film-like grain, no visible patterns. Natural looking on all materials.", icon: Waves, id: "blue-noise" },
    { name: "Bayer Ordered", desc: "Configurable 2×2 to 16×16 matrix. Great for metal and glass.", icon: Grid3X3, id: "bayer-dither" },
    { name: "Halftone Dots", desc: "AM screening dot patterns. Classic newspaper print look.", icon: CircleDot, id: "halftone" },
    { name: "Halftone Lines", desc: "Line-based halftone screening. Bold and graphic.", icon: Minus, id: "halftone-lines" },
    { name: "Crosshatch", desc: "Pen-and-ink crosshatch effect. Artistic and expressive.", icon: Hash, id: "crosshatch" },
    { name: "Spiral Dither", desc: "Concentric spiral dithering pattern.", icon: Target, id: "spiral" },
    { name: "Voronoi Stipple", desc: "Organic stipple dot placement based on image brightness.", icon: CircleDot, id: "voronoi" },
  ]},
  { category: "Threshold & Cleanup", desc: "Essential pre-processing for cutting and clean engravings.", items: [
    { name: "Threshold (Binary)", desc: "Hard black/white cutoff for cutting paths and clean line work.", icon: Contrast, id: "threshold" },
    { name: "Stencil Cut Prep", desc: "Auto-threshold, erode/dilate for laser-cut stencil making.", icon: Scissors, id: "stencil" },
    { name: "Rubber Stamp Prep", desc: "One-click invert, threshold and cleanup for rubber stamp engraving.", icon: Stamp, id: "stamp-prep" },
    { name: "Morphological Clean", desc: "Erode/dilate to remove noise and clean edges in binary images.", icon: Target, id: "morphological" },
    { name: "Gamma Correction", desc: "Fine-tune midtone response curve — critical for matching laser power.", icon: SlidersHorizontal, id: "gamma-correct" },
    { name: "Curves Adjust", desc: "Independent shadow, midtone, and highlight curve control.", icon: Layers, id: "curves" },
  ]},
  { category: "Enhancement", desc: "Improve image quality for optimal laser results.", items: [
    { name: "Auto Levels", desc: "Automatic histogram stretch for optimal brightness and contrast.", icon: SlidersHorizontal, id: "auto-levels" },
    { name: "Portrait Optimizer", desc: "Skin-tone aware prep for portraits — smooths skin, keeps detail.", icon: User, id: "portrait-optimizer" },
    { name: "Sharpen", desc: "Enhance edge detail for cleaner, crisper laser results.", icon: Wand2, id: "sharpen" },
    { name: "Unsharp Mask", desc: "Professional sharpening with separate radius and amount controls.", icon: Eye, id: "unsharp-mask" },
    { name: "Pencil Sketch", desc: "Convert photo to pencil sketch — stunning for wood portraits.", icon: Pen, id: "sketch" },
    { name: "Noise Reduction", desc: "Clean up image noise before dithering for cleaner engravings.", icon: Waves, id: "noise-reduction" },
    { name: "Grayscale", desc: "Perceptual luminance conversion for correct tonal rendering.", icon: Palette, id: "grayscale" },
    { name: "High Contrast", desc: "Maximize contrast for bold engravings on dark materials.", icon: Contrast, id: "high-contrast" },
    { name: "Posterize", desc: "Reduce color levels for bold, graphic-style engravings.", icon: Layers, id: "posterize" },
    { name: "Blur", desc: "Smooth gradients before dithering to reduce noise artifacts.", icon: Droplets, id: "blur" },
    { name: "Vignette / Fade Edges", desc: "Darken edges for focused center engravings. Great on wood and leather.", icon: Lightbulb, id: "vignette" },
    { name: "Pixelate / Chunky", desc: "Large pixel blocks — retro pixel art style or coarse material prep.", icon: LayoutGrid, id: "pixelate" },
  ]},
  { category: "Line Art & Vector", desc: "Convert images to clean line art, vectors, and SVG engrave paths.", items: [
    { name: "Line Drawing", desc: "Extract clean line art from photos with adjustable thickness.", icon: Pen, id: "line-drawing" },
    { name: "Edge Detection", desc: "Sobel operator edge extraction for precise outlines.", icon: Type, id: "edge-detection" },
    { name: "SVG Contour Trace", desc: "Convert to SVG vector contours for cutting or engraving paths.", icon: FileCode, id: "svg-trace" },
    { name: "SVG Stipple", desc: "Stippled SVG dot artwork with variable dot sizes.", icon: Target, id: "svg-stipple" },
    { name: "SVG Horizontal Fill", desc: "Horizontal fill lines as SVG — standard laser fill engrave format.", icon: ScanLine, id: "svg-lines-fill" },
    { name: "Fill Hatch SVG", desc: "Angled hatch fill over dark areas — perfect for LightBurn vector layers.", icon: Hash, id: "fill-hatch" },
  ]},
  { category: "Generative Art (SVG)", desc: "Variable-thickness SVG paths — cut lines on a laser to reveal the image in wood, acrylic, or metal.", items: [
    { name: "Spiral Line Art", desc: "Single continuous spiral where line width maps to image brightness.", icon: Target, id: "spiral-art" },
    { name: "Concentric Rings", desc: "Concentric circular rings with variable stroke width.", icon: CircleDot, id: "concentric-rings" },
    { name: "Parallel Lines Art", desc: "Variable-thickness parallel lines — clean and elegant.", icon: Minus, id: "parallel-lines-art" },
    { name: "Dot Grid Art", desc: "Variable-size dot grid — darker areas get larger dots.", icon: CircleDot, id: "dot-art" },
    { name: "Waveform Art", desc: "Sine wave rows modulated by brightness — stunning portrait style.", icon: Activity, id: "waveform-art" },
    { name: "Zigzag Art", desc: "Angular zigzag rows with variable amplitude from image brightness.", icon: Zap, id: "zigzag-art" },
  ]},
  { category: "3D & Depth", desc: "Generate 3D illusion effects and depth maps for raised engravings.", items: [
    { name: "3D Emboss", desc: "Embossed 3D illusion effect — great for relief-style engraving.", icon: Box, id: "3d-emboss" },
    { name: "3D Lithophane", desc: "Lithophane-style depth map with directional lighting simulation.", icon: Layers, id: "3d-lithophane" },
    { name: "3D Relief", desc: "Combine original photo with emboss for relief carving effect.", icon: Sparkles, id: "3d-relief" },
    { name: "Laser Power Map", desc: "Pure grayscale depth map for variable-power engravers. No dithering.", icon: Cpu, id: "power-map" },
    { name: "Wood Burn Preview", desc: "Sepia simulation to preview how your engraving will look on wood.", icon: Flame, id: "wood-burn-preview" },
  ]},
  { category: "Transform & Layout", desc: "Rotate, flip, resize, and arrange images for your laser bed.", items: [
    { name: "AI Upscale 2×", desc: "Smart interpolation upscaling for low-res source images.", icon: Maximize, id: "upscale" },
    { name: "Rotate 90°", desc: "Rotate clockwise 90°. Fit portrait to landscape laser beds.", icon: RotateCw, id: "rotate-90" },
    { name: "Rotate 180°", desc: "Rotate 180° — correct upside-down material loading.", icon: RotateCw, id: "rotate-180" },
    { name: "Rotate 270°", desc: "Rotate 270° clockwise (90° counter-clockwise).", icon: RotateCw, id: "rotate-270" },
    { name: "Flip Horizontal", desc: "Mirror image horizontally — essential for reverse engraving on acrylic.", icon: FlipHorizontal, id: "flip-h" },
    { name: "Flip Vertical", desc: "Flip image vertically.", icon: FlipHorizontal, id: "flip-v" },
    { name: "Tile Repeat", desc: "Repeat image in a grid pattern. For seamless pattern engravings.", icon: LayoutGrid, id: "tile-repeat" },
    { name: "Invert", desc: "Invert colors for materials that engrave light-on-dark.", icon: RotateCcw, id: "invert" },
    { name: "Background Removal", desc: "Remove white/light backgrounds for clean logo engravings.", icon: Eraser, id: "background-removal" },
    { name: "Dark Background Removal", desc: "Remove black/dark backgrounds — for logos on dark backgrounds.", icon: ZapOff, id: "dark-bg-removal" },
  ]},
];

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
