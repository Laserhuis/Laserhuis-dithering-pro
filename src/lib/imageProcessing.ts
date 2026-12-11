// Client-side image processing engine for laser engraving — Grade A++++ quality

export interface ProcessingOptions {
  brightness: number;
  contrast: number;
  sharpness: number;
  gamma: number;
  invert: boolean;
  grayscale: boolean;
  dithering: DitheringAlgorithm;
  ditherEnabled: boolean;
  threshold: number;
  edgeDetection: boolean;
  blur: number;
  posterize: number;
  // Advanced dithering controls
  ditherStrength: number;       // 0-100, controls error diffusion intensity
  dotSize: number;              // 1-10, for halftone/dot patterns
  lineSpacing: number;          // 1-20, for line-based patterns
  angle: number;                // 0-360, rotation for patterns
  noiseReduction: number;       // 0-100, pre-dither noise cleanup
  midtoneBalance: number;       // -50 to 50, shift midtone response
  highlightProtection: number;  // 0-100, preserve highlight detail
  shadowDetail: number;         // 0-100, preserve shadow detail
  dotGain: number;              // compensates laser dot spread (shifts threshold)
  adaptiveDithering: boolean;   // threshold/diffusion adapt near highlights & shadows
  greenNoiseSize: number;       // cluster size for green-noise dithering
  // Line art / sketch
  lineArtMode: boolean;
  lineArtThickness: number;     // 1-5
  // Unsharp mask
  unsharpRadius: number;        // 0-10
  unsharpAmount: number;        // 0-300
  // Morphological
  erode: number;                // 0-5
  dilate: number;               // 0-5
  // Curves
  curveShadows: number;         // -100 to 100
  curveMidtones: number;        // -100 to 100
  curveHighlights: number;      // -100 to 100
}

export type DitheringAlgorithm =
  | "none"
  | "floyd-steinberg"
  | "atkinson"
  | "jarvis"
  | "stucki"
  | "sierra"
  | "sierra-lite"
  | "burkes"
  | "bayer2"
  | "bayer4"
  | "bayer8"
  | "bayer16"
  | "blue-noise"
  | "green-noise"
  | "ordered"
  | "random"
  | "halftone-dot"
  | "halftone-line"
  | "halftone-hex"
  | "crosshatch"
  | "spiral"
  | "voronoi"
  | "riemersma";

export interface MaterialPreset {
  name: string;
  id: string;
  brightness: number;
  contrast: number;
  sharpness: number;
  gamma: number;
  dithering: DitheringAlgorithm;
  threshold: number;
  description: string;
  category: string;
}


import * as E from "./engine/liveEngine.js";

// All processing is done by the engine copied from the live build (see
// ./engine/liveEngine.js). These typed re-exports keep the old API.

export interface SpiralArtOptions { rings?: number; minWidth?: number; maxWidth?: number; lightness?: number; contrast?: number; scale?: number }
export interface LineArtSVGOptions { spacing?: number; minWidth?: number; maxWidth?: number; angle?: number; lightness?: number; contrast?: number }
export interface DotArtSVGOptions { spacing?: number; minSize?: number; maxSize?: number; lightness?: number; contrast?: number }

export const MATERIAL_PRESETS: MaterialPreset[] = E.MATERIAL_PRESETS;
export const DEFAULT_OPTIONS: ProcessingOptions = E.DEFAULT_OPTIONS;
export const optionsFromPreset: (preset: MaterialPreset) => ProcessingOptions = E.optionsFromPreset;

// Load image from file
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const getImageData: (img: HTMLImageElement, maxWidth?: number) => ImageData = E.getImageData;
export const getImageDataAtSize: (img: HTMLImageElement, width: number, height: number) => ImageData = E.getImageDataAtSize;
export const processImage: (imageData: ImageData, options: ProcessingOptions) => ImageData = E.processImage;
export const imageToSVG: (imageData: ImageData, mode?: "trace" | "stipple" | "lines") => string = E.imageToSVG;
export const generateSpiralSVG: (imageData: ImageData, opts?: SpiralArtOptions) => string = E.generateSpiralSVG;
export const generateParallelLinesSVG: (imageData: ImageData, opts?: LineArtSVGOptions) => string = E.generateParallelLinesSVG;
export const generateConcentricDotsSVG: (imageData: ImageData, opts?: DotArtSVGOptions) => string = E.generateConcentricDotsSVG;
export const generateConcentricRingsSVG: (imageData: ImageData, opts?: SpiralArtOptions) => string = E.generateConcentricRingsSVG;
export const generate3DIllusion: (imageData: ImageData, depth?: number, style?: "emboss" | "lithophane" | "relief") => ImageData = E.generate3DIllusion;
export const previewOnMaterial: (imageData: ImageData, materialId: string) => ImageData = E.previewOnMaterial;
export const getHistogram: (imageData: ImageData) => number[] = E.getHistogram;
export const autoLevels: (imageData: ImageData) => ImageData = E.autoLevels;
export const imageDataToDataURL: (imageData: ImageData, format?: string) => string = E.imageDataToDataURL;
export const imageDataToPNGWithDPI: (imageData: ImageData, dpi?: number) => Blob = E.imageDataToPNGWithDPI;
export const downloadImageWithDPI: (imageData: ImageData, dpi: number, filename: string) => void = E.downloadImageWithDPI;
export const downloadCanvasWithDPI: (canvas: HTMLCanvasElement, dpi: number, filename: string) => void = E.downloadCanvasWithDPI;
export const downloadImage: (dataUrl: string, filename?: string) => void = E.downloadImage;
export const downloadSVG: (svgString: string, filename?: string) => void = E.downloadSVG;
export const applyPhysicalSizeToSVG: (svgString: string, widthPx: number, heightPx: number, dpi: number) => string = E.applyPhysicalSizeToSVG;
export const downloadSVGWithPhysicalSize: (svgString: string, filename: string, widthPx: number, heightPx: number, dpi: number) => void = E.downloadSVGWithPhysicalSize;
export const removeBackground: (imageData: ImageData, tolerance?: number) => ImageData = E.removeBackground;
export const flipHorizontal: (imageData: ImageData) => ImageData = E.flipHorizontal;
export const flipVertical: (imageData: ImageData) => ImageData = E.flipVertical;
export const resizeImageData: (imageData: ImageData, newWidth: number, newHeight: number) => ImageData = E.resizeImageData;
export const rotateImageData: (imageData: ImageData, degrees: 90 | 180 | 270) => ImageData = E.rotateImageData;
export const pixelateImageData: (imageData: ImageData, blockSize: number) => ImageData = E.pixelateImageData;
export const vignetteImageData: (imageData: ImageData, strength: number, feather: number) => ImageData = E.vignetteImageData;
export const sketchEffect: (imageData: ImageData, radius: number, blend: number) => ImageData = E.sketchEffect;
export const woodBurnPreview: (imageData: ImageData, intensity: number) => ImageData = E.woodBurnPreview;
export const stencilEffect: (imageData: ImageData, threshold: number, erode: number, dilate: number) => ImageData = E.stencilEffect;
export const laserPowerMap: (imageData: ImageData, minPower: number, maxPower: number, gamma: number) => ImageData = E.laserPowerMap;
export const generateWaveformSVG: (imageData: ImageData, opts?: { rows?: number; amplitude?: number; frequency?: number; minStroke?: number; maxStroke?: number; lightness?: number; contrast?: number }) => string = E.generateWaveformSVG;
export const generateZigZagSVG: (imageData: ImageData, opts?: { rows?: number; zigWidth?: number; minStroke?: number; maxStroke?: number; lightness?: number; contrast?: number }) => string = E.generateZigZagSVG;
export const generateFillHatchSVG: (imageData: ImageData, opts?: { spacing?: number; angle?: number; threshold?: number }) => string = E.generateFillHatchSVG;
export const tileRepeatImageData: (imageData: ImageData, tilesX: number, tilesY: number) => ImageData = E.tileRepeatImageData;
export const portraitOptimize: (imageData: ImageData, skinProtect: number, clarity: number) => ImageData = E.portraitOptimize;
export const removeDarkBackground: (imageData: ImageData, tolerance?: number) => ImageData = E.removeDarkBackground;

// Download a dataURL as PNG with DPI metadata baked in
export function downloadDataUrlWithDPI(dataUrl: string, dpi: number, filename: string) {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    downloadImageWithDPI(imageData, dpi, filename);
  };
  img.src = dataUrl;
}


export function generateTextureOverlaySVG(imageData: ImageData, opts: {
  pattern?: "grid" | "diagonal" | "dots"; spacing?: number; threshold?: number;
} = {}): string {
  const { pattern = "diagonal", spacing = 4, threshold = 128 } = opts;
  const w = imageData.width, h = imageData.height;
  const elements: string[] = [];
  if (pattern === "grid") {
    for (let y = spacing; y < h; y += spacing) {
      elements.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="black" stroke-width="0.3" opacity="0.4"/>`);
    }
    for (let x = spacing; x < w; x += spacing) {
      elements.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="black" stroke-width="0.3" opacity="0.4"/>`);
    }
  } else if (pattern === "diagonal") {
    const diag = Math.sqrt(w * w + h * h);
    for (let i = -diag; i < diag; i += spacing) {
      elements.push(`<line x1="${i}" y1="0" x2="${i + h}" y2="${h}" stroke="black" stroke-width="0.3" opacity="0.4"/>`);
    }
  } else {
    for (let y = spacing; y < h; y += spacing) {
      for (let x = spacing; x < w; x += spacing) {
        elements.push(`<circle cx="${x}" cy="${y}" r="${spacing * 0.15}" fill="black" opacity="0.5"/>`);
      }
    }
  }
  const pathResult = processImage(imageData, { ...DEFAULT_OPTIONS, grayscale: true, edgeDetection: true, ditherEnabled: false });
  const contours: string[] = [];
  const src = pathResult.data;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (src[(y * w + x) * 4] < threshold) {
        contours.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="black"/>`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g opacity="0.5">${elements.join('\n')}</g>
<g>${contours.join('\n')}</g>
</svg>`;
}
