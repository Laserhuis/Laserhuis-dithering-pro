import { type DitheringAlgorithm } from "@/lib/imageProcessing";

export const DITHERING_OPTIONS: { value: DitheringAlgorithm; label: string; desc: string; category: string }[] = [
  // Error Diffusion
  { value: "floyd-steinberg", label: "Floyd-Steinberg", desc: "Classic, best all-round", category: "Error Diffusion" },
  { value: "atkinson", label: "Atkinson", desc: "Preserves highlights, great for photos", category: "Error Diffusion" },
  { value: "jarvis", label: "Jarvis-Judice-Ninke", desc: "Smooth gradients, slower", category: "Error Diffusion" },
  { value: "stucki", label: "Stucki", desc: "Similar to Jarvis, sharper", category: "Error Diffusion" },
  { value: "sierra", label: "Sierra", desc: "Good balance of speed and quality", category: "Error Diffusion" },
  { value: "sierra-lite", label: "Sierra Lite", desc: "Faster, lighter diffusion", category: "Error Diffusion" },
  { value: "burkes", label: "Burkes", desc: "Fast, good quality", category: "Error Diffusion" },
  { value: "riemersma", label: "Riemersma", desc: "Hilbert curve path, unique texture", category: "Error Diffusion" },
  // Ordered
  { value: "bayer2", label: "Bayer 2×2", desc: "Coarse grid pattern", category: "Ordered" },
  { value: "bayer4", label: "Bayer 4×4", desc: "Medium grid pattern", category: "Ordered" },
  { value: "bayer8", label: "Bayer 8×8", desc: "Fine grid pattern", category: "Ordered" },
  { value: "bayer16", label: "Bayer 16×16", desc: "Ultra-fine grid, smooth tones", category: "Ordered" },
  { value: "blue-noise", label: "Blue Noise", desc: "Organic, film-like grain", category: "Ordered" },
  { value: "green-noise", label: "Green Noise", desc: "Clustered robust grain", category: "Ordered" },
  { value: "ordered", label: "Ordered 4×4", desc: "Classic ordered dither", category: "Ordered" },
  { value: "random", label: "Random / White Noise", desc: "Random threshold per pixel", category: "Ordered" },
  // Pattern
  { value: "halftone-dot", label: "Halftone Dots", desc: "Newspaper-style AM dots", category: "Pattern" },
  { value: "halftone-hex", label: "Hexagonal Halftone", desc: "A++++ honeycomb grid", category: "Pattern" },
  { value: "halftone-line", label: "Halftone Lines", desc: "Parallel line screening", category: "Pattern" },
  { value: "crosshatch", label: "Crosshatch", desc: "Pen-and-ink crosshatching", category: "Pattern" },
  { value: "spiral", label: "Spiral", desc: "Concentric spiral pattern", category: "Pattern" },
  { value: "voronoi", label: "Voronoi Stipple", desc: "Organic stipple dots", category: "Pattern" },
];

export const DITHER_CATEGORIES = ["Error Diffusion", "Ordered", "Pattern"];
