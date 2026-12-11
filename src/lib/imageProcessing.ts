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
  | "ordered"
  | "random"
  | "halftone-dot"
  | "halftone-line"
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

export const MATERIAL_PRESETS: MaterialPreset[] = [
  // Wood
  { id: "plywood", name: "Plywood", brightness: 10, contrast: 30, sharpness: 20, gamma: 1.2, dithering: "floyd-steinberg", threshold: 128, description: "Light wood with medium grain", category: "Wood" },
  { id: "hardwood", name: "Hardwood", brightness: 5, contrast: 40, sharpness: 30, gamma: 1.3, dithering: "atkinson", threshold: 120, description: "Dense wood with fine detail", category: "Wood" },
  { id: "mdf", name: "MDF", brightness: 15, contrast: 25, sharpness: 15, gamma: 1.1, dithering: "floyd-steinberg", threshold: 135, description: "Smooth, uniform surface", category: "Wood" },
  { id: "bamboo", name: "Bamboo", brightness: 10, contrast: 35, sharpness: 25, gamma: 1.2, dithering: "jarvis", threshold: 125, description: "Natural bamboo surface", category: "Wood" },
  { id: "balsa", name: "Balsa Wood", brightness: 20, contrast: 20, sharpness: 10, gamma: 1.0, dithering: "sierra", threshold: 140, description: "Very soft, light wood", category: "Wood" },
  { id: "walnut", name: "Walnut", brightness: -5, contrast: 45, sharpness: 35, gamma: 1.4, dithering: "stucki", threshold: 115, description: "Dark premium hardwood", category: "Wood" },
  { id: "cherry", name: "Cherry", brightness: 0, contrast: 38, sharpness: 28, gamma: 1.25, dithering: "jarvis", threshold: 122, description: "Reddish-brown hardwood", category: "Wood" },
  // Stone & Ceramic
  { id: "slate", name: "Black Slate", brightness: -10, contrast: 50, sharpness: 40, gamma: 0.8, dithering: "stucki", threshold: 110, description: "High contrast dark stone", category: "Stone" },
  { id: "marble", name: "Marble", brightness: -15, contrast: 55, sharpness: 45, gamma: 0.75, dithering: "jarvis", threshold: 105, description: "Polished stone surface", category: "Stone" },
  { id: "tile", name: "Ceramic Tile", brightness: -5, contrast: 45, sharpness: 35, gamma: 0.9, dithering: "jarvis", threshold: 115, description: "Coated ceramic surface", category: "Stone" },
  { id: "painted-tile", name: "Painted Tile", brightness: -5, contrast: 50, sharpness: 35, gamma: 0.85, dithering: "burkes", threshold: 115, description: "Painted ceramic tile", category: "Stone" },
  // Metal
  { id: "anodized-aluminum", name: "Anodized Aluminum", brightness: -20, contrast: 60, sharpness: 50, gamma: 0.6, dithering: "bayer8", threshold: 105, description: "Coated metal surface", category: "Metal" },
  { id: "stainless-steel", name: "Stainless Steel", brightness: -25, contrast: 65, sharpness: 55, gamma: 0.55, dithering: "bayer4", threshold: 100, description: "Polished steel marking", category: "Metal" },
  { id: "brass", name: "Brass", brightness: -15, contrast: 55, sharpness: 45, gamma: 0.65, dithering: "stucki", threshold: 108, description: "Coated brass surface", category: "Metal" },
  // Glass & Acrylic
  { id: "glass", name: "Glass", brightness: -15, contrast: 55, sharpness: 45, gamma: 0.7, dithering: "bayer4", threshold: 100, description: "Transparent glass surface", category: "Glass" },
  { id: "acrylic", name: "Acrylic", brightness: 0, contrast: 40, sharpness: 30, gamma: 1.0, dithering: "floyd-steinberg", threshold: 130, description: "Clear or colored acrylic", category: "Glass" },
  { id: "mirror-acrylic", name: "Mirror Acrylic", brightness: -10, contrast: 50, sharpness: 40, gamma: 0.8, dithering: "atkinson", threshold: 115, description: "Mirror-backed acrylic", category: "Glass" },
  // Fabric & Leather
  { id: "leather", name: "Leather", brightness: 5, contrast: 35, sharpness: 20, gamma: 1.1, dithering: "atkinson", threshold: 125, description: "Natural or faux leather", category: "Fabric" },
  { id: "denim", name: "Denim", brightness: 10, contrast: 30, sharpness: 15, gamma: 1.15, dithering: "floyd-steinberg", threshold: 130, description: "Denim fabric surface", category: "Fabric" },
  { id: "canvas", name: "Canvas", brightness: 5, contrast: 25, sharpness: 20, gamma: 1.15, dithering: "atkinson", threshold: 130, description: "Fabric canvas material", category: "Fabric" },
  // Other
  { id: "cork", name: "Cork", brightness: 10, contrast: 30, sharpness: 15, gamma: 1.2, dithering: "sierra", threshold: 130, description: "Natural cork material", category: "Other" },
  { id: "paper", name: "Cardstock/Paper", brightness: 15, contrast: 20, sharpness: 10, gamma: 1.05, dithering: "floyd-steinberg", threshold: 135, description: "Heavy paper or cardstock", category: "Other" },
  { id: "rubber", name: "Rubber Stamp", brightness: -5, contrast: 60, sharpness: 40, gamma: 0.7, dithering: "none", threshold: 128, description: "Rubber for stamp making", category: "Other" },
];

export const DEFAULT_OPTIONS: ProcessingOptions = {
  brightness: 0,
  contrast: 0,
  sharpness: 0,
  gamma: 1.0,
  invert: false,
  grayscale: true,
  dithering: "floyd-steinberg",
  ditherEnabled: true,
  threshold: 128,
  edgeDetection: false,
  blur: 0,
  posterize: 0,
  ditherStrength: 100,
  dotSize: 3,
  lineSpacing: 4,
  angle: 45,
  noiseReduction: 0,
  midtoneBalance: 0,
  highlightProtection: 0,
  shadowDetail: 0,
  lineArtMode: false,
  lineArtThickness: 2,
  unsharpRadius: 0,
  unsharpAmount: 0,
  erode: 0,
  dilate: 0,
  curveShadows: 0,
  curveMidtones: 0,
  curveHighlights: 0,
};

export function optionsFromPreset(preset: MaterialPreset): ProcessingOptions {
  return {
    ...DEFAULT_OPTIONS,
    brightness: preset.brightness,
    contrast: preset.contrast,
    sharpness: preset.sharpness,
    gamma: preset.gamma,
    dithering: preset.dithering,
    threshold: preset.threshold,
    grayscale: true,
    ditherEnabled: true,
  };
}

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

// Get ImageData from HTMLImageElement
export function getImageData(img: HTMLImageElement, maxWidth?: number): ImageData {
  const canvas = document.createElement("canvas");
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (maxWidth && w > maxWidth) {
    const ratio = maxWidth / w;
    w = maxWidth;
    h = Math.round(h * ratio);
  }
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

export function getImageDataAtSize(img: HTMLImageElement, width: number, height: number): ImageData {
  const targetWidth = Math.max(1, Math.round(width));
  const targetHeight = Math.max(1, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return ctx.getImageData(0, 0, targetWidth, targetHeight);
}

// ============ MAIN PROCESSING PIPELINE ============

export function processImage(imageData: ImageData, options: ProcessingOptions): ImageData {
  const width = imageData.width;
  const height = imageData.height;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(imageData, 0, 0);
  let data = ctx.getImageData(0, 0, width, height);

  // 1. Grayscale
  if (options.grayscale) data = applyGrayscale(data);

  // 2. Noise reduction (before other adjustments)
  if (options.noiseReduction > 0) data = applyMedianFilter(data, options.noiseReduction);

  // 3. Tone curves
  if (options.curveShadows !== 0 || options.curveMidtones !== 0 || options.curveHighlights !== 0)
    data = applyToneCurves(data, options.curveShadows, options.curveMidtones, options.curveHighlights);

  // 4. Brightness & Contrast
  if (options.brightness !== 0 || options.contrast !== 0)
    data = applyBrightnessContrast(data, options.brightness, options.contrast);

  // 5. Gamma
  if (options.gamma !== 1.0) data = applyGamma(data, options.gamma);

  // 6. Midtone balance
  if (options.midtoneBalance !== 0) data = applyMidtoneBalance(data, options.midtoneBalance);

  // 7. Highlight/shadow protection
  if (options.highlightProtection > 0 || options.shadowDetail > 0)
    data = applyDynamicRange(data, options.highlightProtection, options.shadowDetail);

  // 8. Blur
  if (options.blur > 0) data = applyBoxBlur(data, options.blur);

  // 9. Unsharp mask
  if (options.unsharpAmount > 0 && options.unsharpRadius > 0)
    data = applyUnsharpMask(data, options.unsharpRadius, options.unsharpAmount);

  // 10. Sharpen
  if (options.sharpness > 0) data = applySharpen(data, options.sharpness);

  // 11. Edge Detection
  if (options.edgeDetection) data = applyEdgeDetection(data);

  // 12. Line art extraction
  if (options.lineArtMode) data = applyLineArt(data, options.lineArtThickness);

  // 13. Posterize
  if (options.posterize >= 2) data = applyPosterize(data, options.posterize);

  // 14. Invert
  if (options.invert) data = applyInvert(data);

  // 15. Morphological operations
  if (options.erode > 0) data = applyMorphology(data, options.erode, "erode");
  if (options.dilate > 0) data = applyMorphology(data, options.dilate, "dilate");

  // 16. Dithering (always last)
  if (options.ditherEnabled && options.dithering !== "none")
    data = applyDithering(data, options);

  return data;
}

// ============ CORE FILTERS ============

function applyGrayscale(imageData: ImageData): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  for (let i = 0; i < d.length; i += 4) {
    const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = gray;
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyBrightnessContrast(imageData: ImageData, brightness: number, contrast: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const b = brightness * 2.55; // map -100..100 to -255..255
  // Standard contrast formula: map -100..100 to -255..255
  const contrastVal = contrast * 2.55;
  const factor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
  for (let i = 0; i < d.length; i += 4) {
    for (let j = 0; j < 3; j++) {
      let val = d[i + j] + b;
      val = factor * (val - 128) + 128;
      d[i + j] = Math.max(0, Math.min(255, val));
    }
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyGamma(imageData: ImageData, gamma: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const invGamma = 1 / gamma;
  const lut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) lut[i] = Math.round(255 * Math.pow(i / 255, invGamma));
  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]];
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyInvert(imageData: ImageData): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2];
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyPosterize(imageData: ImageData, levels: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const step = 255 / (levels - 1);
  for (let i = 0; i < d.length; i += 4) {
    for (let j = 0; j < 3; j++) d[i + j] = Math.round(Math.round(d[i + j] / step) * step);
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applySharpen(imageData: ImageData, amount: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const d = new Uint8ClampedArray(src);
  const strength = amount / 100 * 2;
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0, ki = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += src[((y + ky) * w + (x + kx)) * 4 + c] * kernel[ki++];
          }
        }
        const idx = (y * w + x) * 4 + c;
        d[idx] = Math.max(0, Math.min(255, src[idx] + (sum - src[idx]) * strength));
      }
    }
  }
  return new ImageData(d, w, h);
}

function applyBoxBlur(imageData: ImageData, radius: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = new Uint8ClampedArray(imageData.data);
  const d = new Uint8ClampedArray(src);
  const r = Math.round(radius);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let rr = 0, gg = 0, bb = 0, count = 0;
      for (let ky = -r; ky <= r; ky++) {
        for (let kx = -r; kx <= r; kx++) {
          const ny = y + ky, nx = x + kx;
          if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
            const idx = (ny * w + nx) * 4;
            rr += src[idx]; gg += src[idx + 1]; bb += src[idx + 2]; count++;
          }
        }
      }
      const idx = (y * w + x) * 4;
      d[idx] = rr / count; d[idx + 1] = gg / count; d[idx + 2] = bb / count;
    }
  }
  return new ImageData(d, w, h);
}

function applyEdgeDetection(imageData: ImageData): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const d = new Uint8ClampedArray(src.length);
  const gx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const gy = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let sumX = 0, sumY = 0, ki = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const gray = src[((y + ky) * w + (x + kx)) * 4];
          sumX += gray * gx[ki]; sumY += gray * gy[ki]; ki++;
        }
      }
      const mag = Math.min(255, Math.sqrt(sumX * sumX + sumY * sumY));
      const idx = (y * w + x) * 4;
      d[idx] = d[idx + 1] = d[idx + 2] = mag; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

// ============ NEW ADVANCED FILTERS ============

function applyMedianFilter(imageData: ImageData, strength: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const d = new Uint8ClampedArray(src);
  const r = Math.max(1, Math.round(strength / 25));
  for (let y = r; y < h - r; y++) {
    for (let x = r; x < w - r; x++) {
      const vals: number[] = [];
      for (let ky = -r; ky <= r; ky++) {
        for (let kx = -r; kx <= r; kx++) {
          vals.push(src[((y + ky) * w + (x + kx)) * 4]);
        }
      }
      vals.sort((a, b) => a - b);
      const median = vals[Math.floor(vals.length / 2)];
      const idx = (y * w + x) * 4;
      d[idx] = d[idx + 1] = d[idx + 2] = median;
    }
  }
  return new ImageData(d, w, h);
}

function applyToneCurves(imageData: ImageData, shadows: number, midtones: number, highlights: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const lut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    let v = i / 255;
    // Shadows affect lower range
    if (v < 0.33) v += (shadows / 100) * 0.15 * (1 - v / 0.33);
    // Midtones affect middle range
    else if (v < 0.66) v += (midtones / 100) * 0.15 * Math.sin((v - 0.33) / 0.33 * Math.PI);
    // Highlights affect upper range
    else v += (highlights / 100) * 0.15 * ((v - 0.66) / 0.34);
    lut[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }
  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]];
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyMidtoneBalance(imageData: ImageData, balance: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const shift = balance / 100;
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const v = d[i + c] / 255;
      // Apply S-curve midtone shift
      const adjusted = v + shift * 0.3 * Math.sin(v * Math.PI);
      d[i + c] = Math.max(0, Math.min(255, Math.round(adjusted * 255)));
    }
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyDynamicRange(imageData: ImageData, highlightProt: number, shadowDet: number): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  const hp = highlightProt / 100;
  const sd = shadowDet / 100;
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      let v = d[i + c] / 255;
      // Protect highlights from clipping
      if (v > 0.7 && hp > 0) {
        const excess = (v - 0.7) / 0.3;
        v = 0.7 + 0.3 * Math.pow(excess, 1 + hp);
      }
      // Reveal shadow detail
      if (v < 0.3 && sd > 0) {
        const depth = (0.3 - v) / 0.3;
        v = 0.3 - 0.3 * Math.pow(depth, 1 + sd);
      }
      d[i + c] = Math.max(0, Math.min(255, Math.round(v * 255)));
    }
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyUnsharpMask(imageData: ImageData, radius: number, amount: number): ImageData {
  const blurred = applyBoxBlur(imageData, radius);
  const d = new Uint8ClampedArray(imageData.data);
  const src = imageData.data;
  const blurData = blurred.data;
  const a = amount / 100;
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const diff = src[i + c] - blurData[i + c];
      d[i + c] = Math.max(0, Math.min(255, Math.round(src[i + c] + diff * a)));
    }
  }
  return new ImageData(d, imageData.width, imageData.height);
}

function applyLineArt(imageData: ImageData, thickness: number): ImageData {
  // Canny-like edge detection with adjustable thickness
  let data = applyGrayscale(imageData);
  data = applyBoxBlur(data, 1);
  const w = data.width, h = data.height;
  const src = data.data;
  const d = new Uint8ClampedArray(src.length);
  
  // Sobel
  const gx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const gy = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  const magnitudes = new Float32Array(w * h);
  
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let sumX = 0, sumY = 0, ki = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const g = src[((y + ky) * w + (x + kx)) * 4];
          sumX += g * gx[ki]; sumY += g * gy[ki]; ki++;
        }
      }
      magnitudes[y * w + x] = Math.sqrt(sumX * sumX + sumY * sumY);
    }
  }
  
  // Adaptive threshold based on mean magnitude
  let sum = 0;
  for (let i = 0; i < magnitudes.length; i++) sum += magnitudes[i];
  const mean = sum / magnitudes.length;
  const thresh = mean * (1.5 / thickness);
  
  // Thicken lines
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let maxMag = 0;
      const r = Math.floor(thickness / 2);
      for (let ky = -r; ky <= r; ky++) {
        for (let kx = -r; kx <= r; kx++) {
          const ny = y + ky, nx = x + kx;
          if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
            maxMag = Math.max(maxMag, magnitudes[ny * w + nx]);
          }
        }
      }
      const idx = (y * w + x) * 4;
      const val = maxMag > thresh ? 0 : 255;
      d[idx] = d[idx + 1] = d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

function applyMorphology(imageData: ImageData, size: number, mode: "erode" | "dilate"): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const d = new Uint8ClampedArray(src);
  const r = Math.round(size);
  for (let y = r; y < h - r; y++) {
    for (let x = r; x < w - r; x++) {
      let val = mode === "erode" ? 255 : 0;
      for (let ky = -r; ky <= r; ky++) {
        for (let kx = -r; kx <= r; kx++) {
          const g = src[((y + ky) * w + (x + kx)) * 4];
          val = mode === "erode" ? Math.min(val, g) : Math.max(val, g);
        }
      }
      const idx = (y * w + x) * 4;
      d[idx] = d[idx + 1] = d[idx + 2] = val;
    }
  }
  return new ImageData(d, w, h);
}

// ============ DITHERING ENGINE (Grade A++++) ============

// sRGB <-> Linear conversion for perceptually correct dithering
function sRGBToLinear(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function linearToSRGB(v: number): number {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(s * 255)));
}

// Build LUTs once for performance
const _srgbToLinearLUT = new Float32Array(256);
const _linearToSrgbLUT = new Uint8Array(4096);
(function buildLUTs() {
  for (let i = 0; i < 256; i++) _srgbToLinearLUT[i] = sRGBToLinear(i);
  for (let i = 0; i < 4096; i++) _linearToSrgbLUT[i] = linearToSRGB(i / 4095);
})();

function applyDithering(imageData: ImageData, options: ProcessingOptions): ImageData {
  const { dithering, threshold, ditherStrength, dotSize, lineSpacing, angle } = options;
  const strength = ditherStrength / 100;
  
  switch (dithering) {
    case "floyd-steinberg": return errorDiffusion(imageData, threshold, strength, [[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]]);
    case "atkinson": return errorDiffusion(imageData, threshold, strength, [[1,0,1/8],[2,0,1/8],[-1,1,1/8],[0,1,1/8],[1,1,1/8],[0,2,1/8]]);
    case "jarvis": return errorDiffusion(imageData, threshold, strength, [
      [1,0,7/48],[2,0,5/48],[-2,1,3/48],[-1,1,5/48],[0,1,7/48],[1,1,5/48],[2,1,3/48],
      [-2,2,1/48],[-1,2,3/48],[0,2,5/48],[1,2,3/48],[2,2,1/48]
    ]);
    case "stucki": return errorDiffusion(imageData, threshold, strength, [
      [1,0,8/42],[2,0,4/42],[-2,1,2/42],[-1,1,4/42],[0,1,8/42],[1,1,4/42],[2,1,2/42],
      [-2,2,1/42],[-1,2,2/42],[0,2,4/42],[1,2,2/42],[2,2,1/42]
    ]);
    case "sierra": return errorDiffusion(imageData, threshold, strength, [
      [1,0,5/32],[2,0,3/32],[-2,1,2/32],[-1,1,4/32],[0,1,5/32],[1,1,4/32],[2,1,2/32],
      [-1,2,2/32],[0,2,3/32],[1,2,2/32]
    ]);
    case "sierra-lite": return errorDiffusion(imageData, threshold, strength, [[1,0,2/4],[-1,1,1/4],[0,1,1/4]]);
    case "burkes": return errorDiffusion(imageData, threshold, strength, [
      [1,0,8/32],[2,0,4/32],[-2,1,2/32],[-1,1,4/32],[0,1,8/32],[1,1,4/32],[2,1,2/32]
    ]);
    case "bayer2": return orderedDither(imageData, 2);
    case "bayer4": return orderedDither(imageData, 4);
    case "bayer8": return orderedDither(imageData, 8);
    case "bayer16": return orderedDither(imageData, 16);
    case "ordered": return orderedDither(imageData, 4);
    case "random": return randomDither(imageData);
    case "blue-noise": return blueNoiseDither(imageData);
    case "halftone-dot": return halftoneDotDither(imageData, dotSize, angle);
    case "halftone-line": return halftoneLineDither(imageData, lineSpacing, angle);
    case "crosshatch": return crosshatchDither(imageData, lineSpacing, threshold);
    case "spiral": return spiralDither(imageData, dotSize);
    case "voronoi": return voronoiDither(imageData, dotSize);
    case "riemersma": return riemersmaDither(imageData, threshold, strength);
    default: return imageData;
  }
}

type DiffusionMatrix = [number, number, number][];

function errorDiffusion(imageData: ImageData, threshold: number, strength: number, matrix: DiffusionMatrix): ImageData {
  const w = imageData.width, h = imageData.height;
  
  // Convert to linear light space for perceptually correct dithering
  const pixels = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) pixels[i] = _srgbToLinearLUT[imageData.data[i * 4]];
  
  // Threshold in linear space
  const linearThreshold = sRGBToLinear(threshold);
  
  // Serpentine scanning eliminates directional artifacts
  for (let y = 0; y < h; y++) {
    const reverse = y & 1; // alternate direction each row
    const xStart = reverse ? w - 1 : 0;
    const xEnd = reverse ? -1 : w;
    const xStep = reverse ? -1 : 1;
    
    for (let x = xStart; x !== xEnd; x += xStep) {
      const idx = y * w + x;
      const oldVal = pixels[idx];
      const newVal = oldVal < linearThreshold ? 0.0 : 1.0;
      pixels[idx] = newVal;
      const error = (oldVal - newVal) * strength;
      
      for (const [dx, dy, weight] of matrix) {
        const actualDx = reverse ? -dx : dx; // mirror for serpentine
        const nx = x + actualDx, ny = y + dy;
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
          pixels[ny * w + nx] += error * weight;
        }
      }
    }
  }
  
  // Convert back to sRGB
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let i = 0; i < w * h; i++) {
    const val = pixels[i] < 0.5 ? 0 : 255;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = val; d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

function getBayerMatrix(size: number): number[][] {
  if (size === 2) return [[0, 2], [3, 1]];
  const half = size / 2;
  const smaller = getBayerMatrix(half);
  const m: number[][] = Array.from({ length: size }, () => new Array(size));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sy = y % half, sx = x % half;
      const quadrant = (y < half ? 0 : 2) + (x < half ? 0 : 1);
      const offsets = [0, 2, 3, 1];
      m[y][x] = 4 * smaller[sy][sx] + offsets[quadrant];
    }
  }
  return m;
}

function orderedDither(imageData: ImageData, size: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const matrix = getBayerMatrix(size);
  const n = size * size;
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      // Work in linear space for perceptual accuracy
      const linear = _srgbToLinearLUT[imageData.data[idx]];
      const thresh = (matrix[y % size][x % size] + 0.5) / n;
      const val = linear > thresh ? 255 : 0;
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

function randomDither(imageData: ImageData): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let i = 0; i < w * h; i++) {
    const gray = imageData.data[i * 4];
    const val = gray > Math.random() * 255 ? 255 : 0;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = val; d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

function blueNoiseDither(imageData: ImageData): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  // Generate blue noise via void-and-cluster approximation
  const noiseMap = generateBlueNoise(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const gray = imageData.data[idx];
      const val = gray > noiseMap[y * w + x] ? 255 : 0;
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

function generateBlueNoise(w: number, h: number): Float32Array {
  // Approximation using interleaved Bayer + jitter for performance
  const noise = new Float32Array(w * h);
  const bayer = getBayerMatrix(16);
  const n = 16 * 16;
  // Seed based on position for deterministic but varied results
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const bayerVal = ((bayer[y % 16][x % 16] + 0.5) / n) * 255;
      // R2 sequence for low-discrepancy jitter
      const r2x = (x * 0.7548776662 + y * 0.5698402909) % 1;
      const jitter = (r2x - 0.5) * 40;
      noise[y * w + x] = Math.max(0, Math.min(255, bayerVal + jitter));
    }
  }
  return noise;
}

// Halftone dot pattern — simulates AM screening
function halftoneDotDither(imageData: ImageData, dotSize: number, angle: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  const rad = (angle * Math.PI) / 180;
  const cosA = Math.cos(rad), sinA = Math.sin(rad);
  const cellSize = Math.max(2, dotSize * 2);
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Rotate coordinates
      const rx = x * cosA + y * sinA;
      const ry = -x * sinA + y * cosA;
      // Cell position
      const cx = (rx % cellSize + cellSize) % cellSize - cellSize / 2;
      const cy = (ry % cellSize + cellSize) % cellSize - cellSize / 2;
      const dist = Math.sqrt(cx * cx + cy * cy);
      const maxDist = cellSize * 0.707;
      
      const idx = (y * w + x) * 4;
      const gray = imageData.data[idx] / 255;
      const dotRadius = (1 - gray) * maxDist;
      const val = dist < dotRadius ? 0 : 255;
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

// Halftone line pattern
function halftoneLineDither(imageData: ImageData, spacing: number, angle: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  const rad = (angle * Math.PI) / 180;
  const cosA = Math.cos(rad), sinA = Math.sin(rad);
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const rotated = x * cosA + y * sinA;
      const linePos = ((rotated % spacing) + spacing) % spacing;
      const idx = (y * w + x) * 4;
      const gray = imageData.data[idx] / 255;
      const lineWidth = (1 - gray) * spacing;
      const val = linePos < lineWidth ? 0 : 255;
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

// Crosshatch dithering
function crosshatchDither(imageData: ImageData, spacing: number, threshold: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const gray = imageData.data[idx];
      let val = 255;
      
      // Layer 1: Horizontal lines for darkest areas
      if (gray < threshold * 0.3 && y % spacing === 0) val = 0;
      // Layer 2: Vertical lines
      if (gray < threshold * 0.5 && x % spacing === 0) val = 0;
      // Layer 3: Diagonal /
      if (gray < threshold * 0.7 && (x + y) % spacing === 0) val = 0;
      // Layer 4: Diagonal \
      if (gray < threshold * 0.9 && (x - y + 1000 * spacing) % spacing === 0) val = 0;
      // Solid black for very dark
      if (gray < threshold * 0.15) val = 0;
      
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

// Spiral dither
function spiralDither(imageData: ImageData, dotSize: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  const cellSize = Math.max(3, dotSize * 3);
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = ((x % cellSize) - cellSize / 2) / (cellSize / 2);
      const cy = ((y % cellSize) - cellSize / 2) / (cellSize / 2);
      const angle = Math.atan2(cy, cx);
      const dist = Math.sqrt(cx * cx + cy * cy);
      const spiral = (angle / (2 * Math.PI) + dist + 1) % 1;
      
      const idx = (y * w + x) * 4;
      const gray = imageData.data[idx] / 255;
      const val = spiral < (1 - gray) ? 0 : 255;
      d[idx] = d[idx + 1] = d[idx + 2] = val; d[idx + 3] = 255;
    }
  }
  return new ImageData(d, w, h);
}

// Voronoi stippling approximation
function voronoiDither(imageData: ImageData, dotSize: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  d.fill(255);
  
  const cellSize = Math.max(3, dotSize * 2);
  // Place dots based on darkness
  for (let cy = 0; cy < h; cy += cellSize) {
    for (let cx = 0; cx < w; cx += cellSize) {
      // Sample average darkness in cell
      let totalGray = 0, count = 0;
      for (let dy = 0; dy < cellSize && cy + dy < h; dy++) {
        for (let dx = 0; dx < cellSize && cx + dx < w; dx++) {
          totalGray += imageData.data[((cy + dy) * w + (cx + dx)) * 4];
          count++;
        }
      }
      const avgGray = totalGray / count;
      const dotRadius = ((255 - avgGray) / 255) * (cellSize / 2);
      
      // Draw dot
      const centerX = cx + cellSize / 2;
      const centerY = cy + cellSize / 2;
      for (let dy = -dotRadius; dy <= dotRadius; dy++) {
        for (let dx = -dotRadius; dx <= dotRadius; dx++) {
          if (dx * dx + dy * dy <= dotRadius * dotRadius) {
            const px = Math.round(centerX + dx);
            const py = Math.round(centerY + dy);
            if (px >= 0 && px < w && py >= 0 && py < h) {
              const idx = (py * w + px) * 4;
              d[idx] = d[idx + 1] = d[idx + 2] = 0;
            }
          }
        }
      }
    }
  }
  
  // Set alpha
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  return new ImageData(d, w, h);
}

// Riemersma dithering (Hilbert curve based)
function riemersmaDither(imageData: ImageData, threshold: number, strength: number): ImageData {
  const w = imageData.width, h = imageData.height;
  // Work in linear light space
  const pixels = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) pixels[i] = _srgbToLinearLUT[imageData.data[i * 4]];
  
  const linearThreshold = sRGBToLinear(threshold);
  
  // Process along serpentine path with error queue
  const queueSize = 16;
  const queue = new Float32Array(queueSize).fill(0);
  const weights = new Float32Array(queueSize);
  let totalWeight = 0;
  for (let i = 0; i < queueSize; i++) {
    weights[i] = Math.pow(0.8, i);
    totalWeight += weights[i];
  }
  for (let i = 0; i < queueSize; i++) weights[i] /= totalWeight;
  
  for (let y = 0; y < h; y++) {
    const leftToRight = y % 2 === 0;
    for (let xi = 0; xi < w; xi++) {
      const x = leftToRight ? xi : w - 1 - xi;
      const idx = y * w + x;
      
      let errorSum = 0;
      for (let q = 0; q < queueSize; q++) errorSum += queue[q] * weights[q];
      pixels[idx] += errorSum * strength;
      
      const oldVal = pixels[idx];
      const newVal = oldVal < linearThreshold ? 0.0 : 1.0;
      pixels[idx] = newVal;
      const error = oldVal - newVal;
      
      for (let q = queueSize - 1; q > 0; q--) queue[q] = queue[q - 1];
      queue[0] = error;
    }
  }
  
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let i = 0; i < w * h; i++) {
    const val = pixels[i] < 0.5 ? 0 : 255;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = val; d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

// ============ SVG CONVERSION ============

export function imageToSVG(imageData: ImageData, mode: "trace" | "stipple" | "lines" = "trace"): string {
  const w = imageData.width, h = imageData.height;
  
  if (mode === "stipple") return stippleSVG(imageData);
  if (mode === "lines") return linesSVG(imageData);
  return traceSVG(imageData);
}

function traceSVG(imageData: ImageData): string {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const paths: string[] = [];
  const visited = new Uint8Array(w * h);
  
  // Simple contour tracing
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      const gray = src[idx * 4];
      if (gray > 128) continue;
      
      // Check if edge pixel
      const neighbors = [
        src[((y - 1) * w + x) * 4],
        src[((y + 1) * w + x) * 4],
        src[(y * w + x - 1) * 4],
        src[(y * w + x + 1) * 4],
      ];
      const isEdge = neighbors.some(n => n > 128);
      if (!isEdge) continue;
      
      visited[idx] = 1;
      paths.push(`M${x},${y}`);
      
      // Follow contour
      let cx = x, cy = y;
      let dir = 0;
      const dx = [1, 0, -1, 0];
      const dy = [0, 1, 0, -1];
      for (let step = 0; step < 1000; step++) {
        let found = false;
        for (let turn = 0; turn < 4; turn++) {
          const d = (dir + turn + 3) % 4;
          const nx = cx + dx[d], ny = cy + dy[d];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && !visited[ny * w + nx] && src[(ny * w + nx) * 4] < 128) {
            visited[ny * w + nx] = 1;
            paths.push(`L${nx},${ny}`);
            cx = nx; cy = ny; dir = d;
            found = true; break;
          }
        }
        if (!found) break;
      }
    }
  }
  
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<path d="${paths.join(' ')}" fill="none" stroke="black" stroke-width="1"/>
</svg>`;
}

function stippleSVG(imageData: ImageData): string {
  const w = imageData.width, h = imageData.height;
  const circles: string[] = [];
  const step = 4;
  
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const gray = imageData.data[(y * w + x) * 4];
      const r = ((255 - gray) / 255) * (step / 2);
      if (r > 0.3) {
        circles.push(`<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="black"/>`);
      }
    }
  }
  
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
${circles.join('\n')}
</svg>`;
}

function linesSVG(imageData: ImageData): string {
  const w = imageData.width, h = imageData.height;
  const lines: string[] = [];
  const step = 3;
  
  for (let y = 0; y < h; y += step) {
    let inLine = false;
    let startX = 0;
    for (let x = 0; x < w; x++) {
      const gray = imageData.data[(y * w + x) * 4];
      if (gray < 128 && !inLine) { inLine = true; startX = x; }
      else if ((gray >= 128 || x === w - 1) && inLine) {
        lines.push(`<line x1="${startX}" y1="${y}" x2="${x}" y2="${y}" stroke="black" stroke-width="${Math.min(step, 2)}"/>`);
        inLine = false;
      }
    }
  }
  
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
${lines.join('\n')}
</svg>`;
}

// ============ SPIRAL BETTY-STYLE SVG GENERATORS ============

interface SpiralArtOptions {
  rings?: number;          // number of spiral turns
  minWidth?: number;       // min stroke width (mm)
  maxWidth?: number;       // max stroke width (mm)
  lightness?: number;      // -100 to 100
  contrast?: number;       // -100 to 100
  scale?: number;          // image scale 0.1-3
}

interface LineArtSVGOptions {
  spacing?: number;        // line spacing in px
  minWidth?: number;       // min stroke width
  maxWidth?: number;       // max stroke width
  angle?: number;          // line angle in degrees
  lightness?: number;
  contrast?: number;
}

interface DotArtSVGOptions {
  spacing?: number;        // dot spacing
  minSize?: number;        // min dot radius
  maxSize?: number;        // max dot radius
  lightness?: number;
  contrast?: number;
}

function sampleBrightness(imageData: ImageData, x: number, y: number): number {
  const w = imageData.width, h = imageData.height;
  const ix = Math.max(0, Math.min(w - 1, Math.round(x)));
  const iy = Math.max(0, Math.min(h - 1, Math.round(y)));
  const idx = (iy * w + ix) * 4;
  return (imageData.data[idx] * 0.299 + imageData.data[idx + 1] * 0.587 + imageData.data[idx + 2] * 0.114) / 255;
}

function adjustBrightnessContrast(val: number, lightness: number, contrast: number): number {
  let v = val + lightness / 100;
  if (contrast !== 0) {
    const c = contrast / 100;
    v = 0.5 + (v - 0.5) * (1 + c);
  }
  return Math.max(0, Math.min(1, v));
}

export function generateSpiralSVG(imageData: ImageData, opts: SpiralArtOptions = {}): string {
  const {
    rings = 80,
    minWidth = 0.3,
    maxWidth = 4,
    lightness = 0,
    contrast = 0,
    scale = 1,
  } = opts;

  const w = imageData.width, h = imageData.height;
  const size = Math.max(w, h);
  const cx = w / 2, cy = h / 2;
  const maxR = Math.min(w, h) / 2 * scale;

  // Build spiral as SVG path with variable stroke width using many small segments
  const segments: string[] = [];
  const totalPoints = rings * 360;
  const radiusStep = maxR / totalPoints;
  
  let lastX = cx, lastY = cy;
  let currentPath: { d: string; width: number }[] = [];
  
  // Generate polyline segments grouped by similar stroke width
  const points: { x: number; y: number; width: number }[] = [];
  
  for (let i = 0; i <= totalPoints; i++) {
    const angle = (i / 360) * Math.PI * 2;
    const r = i * radiusStep;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    
    if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
    
    const brightness = sampleBrightness(imageData, x, y);
    const adjusted = adjustBrightnessContrast(brightness, lightness, contrast);
    // Darker = thicker line (for cutting: thicker line = more material removed)
    const strokeW = minWidth + (1 - adjusted) * (maxWidth - minWidth);
    
    points.push({ x, y, width: strokeW });
  }

  if (points.length < 2) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"></svg>`;
  }

  // Group into segments of similar width for efficient SVG
  const pathSegments: { points: { x: number; y: number }[]; width: number }[] = [];
  let seg: { points: { x: number; y: number }[]; width: number } = { points: [points[0]], width: points[0].width };
  
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (Math.abs(p.width - seg.width) > 0.15 || seg.points.length > 20) {
      // Start new segment, overlap by one point for continuity
      pathSegments.push(seg);
      seg = { points: [seg.points[seg.points.length - 1]], width: p.width };
    }
    seg.points.push(p);
  }
  pathSegments.push(seg);

  const pathElements = pathSegments.map(s => {
    if (s.points.length < 2) return "";
    let d = `M${s.points[0].x.toFixed(1)},${s.points[0].y.toFixed(1)}`;
    for (let i = 1; i < s.points.length; i++) {
      d += `L${s.points[i].x.toFixed(1)},${s.points[i].y.toFixed(1)}`;
    }
    return `<path d="${d}" fill="none" stroke="black" stroke-width="${s.width.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).filter(Boolean);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${pathElements.join('\n')}</g>
</svg>`;
}

export function generateParallelLinesSVG(imageData: ImageData, opts: LineArtSVGOptions = {}): string {
  const {
    spacing = 4,
    minWidth = 0.2,
    maxWidth = 3.5,
    angle = 0,
    lightness = 0,
    contrast = 0,
  } = opts;

  const w = imageData.width, h = imageData.height;
  const rad = (angle * Math.PI) / 180;
  const cosA = Math.cos(rad), sinA = Math.sin(rad);
  
  // Calculate sweep distance
  const diagonal = Math.sqrt(w * w + h * h);
  const numLines = Math.ceil(diagonal / spacing);
  
  const pathElements: string[] = [];
  
  for (let i = -numLines; i <= numLines; i++) {
    const offset = i * spacing;
    // Line perpendicular offset from center
    const ox = -sinA * offset + w / 2;
    const oy = cosA * offset + h / 2;
    
    // Sample along the line direction
    const samplePoints: { x: number; y: number; width: number }[] = [];
    
    for (let t = -diagonal; t <= diagonal; t += 1.5) {
      const x = ox + cosA * t;
      const y = oy + sinA * t;
      
      if (x < -5 || x > w + 5 || y < -5 || y > h + 5) continue;
      
      const brightness = sampleBrightness(imageData, x, y);
      const adjusted = adjustBrightnessContrast(brightness, lightness, contrast);
      const strokeW = minWidth + (1 - adjusted) * (maxWidth - minWidth);
      
      samplePoints.push({ x, y, width: strokeW });
    }
    
    if (samplePoints.length < 2) continue;
    
    // Group into width-segments
    let seg = { pts: [samplePoints[0]], w: samplePoints[0].width };
    const segs: typeof seg[] = [];
    
    for (let j = 1; j < samplePoints.length; j++) {
      const p = samplePoints[j];
      if (Math.abs(p.width - seg.w) > 0.12 || seg.pts.length > 15) {
        segs.push(seg);
        seg = { pts: [seg.pts[seg.pts.length - 1]], w: p.width };
      }
      seg.pts.push(p);
    }
    segs.push(seg);
    
    for (const s of segs) {
      if (s.pts.length < 2) continue;
      let d = `M${s.pts[0].x.toFixed(1)},${s.pts[0].y.toFixed(1)}`;
      for (let k = 1; k < s.pts.length; k++) {
        d += `L${s.pts[k].x.toFixed(1)},${s.pts[k].y.toFixed(1)}`;
      }
      pathElements.push(`<path d="${d}" fill="none" stroke="black" stroke-width="${s.w.toFixed(2)}" stroke-linecap="round"/>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${pathElements.join('\n')}</g>
</svg>`;
}

export function generateConcentricDotsSVG(imageData: ImageData, opts: DotArtSVGOptions = {}): string {
  const {
    spacing = 5,
    minSize = 0.2,
    maxSize = 2.5,
    lightness = 0,
    contrast = 0,
  } = opts;

  const w = imageData.width, h = imageData.height;
  const circles: string[] = [];

  for (let y = spacing / 2; y < h; y += spacing) {
    for (let x = spacing / 2; x < w; x += spacing) {
      const brightness = sampleBrightness(imageData, x, y);
      const adjusted = adjustBrightnessContrast(brightness, lightness, contrast);
      const r = minSize + (1 - adjusted) * (maxSize - minSize);
      if (r > minSize + 0.05) {
        circles.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="black"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
${circles.join('\n')}
</svg>`;
}

export function generateConcentricRingsSVG(imageData: ImageData, opts: SpiralArtOptions = {}): string {
  const {
    rings = 60,
    minWidth = 0.3,
    maxWidth = 4,
    lightness = 0,
    contrast = 0,
  } = opts;

  const w = imageData.width, h = imageData.height;
  const cx = w / 2, cy = h / 2;
  const maxR = Math.sqrt(cx * cx + cy * cy);
  const ringSpacing = maxR / rings;
  const pathElements: string[] = [];

  for (let i = 1; i <= rings; i++) {
    const r = i * ringSpacing;
    const circumference = 2 * Math.PI * r;
    const numPoints = Math.max(36, Math.round(circumference / 2));
    
    const points: { x: number; y: number; width: number }[] = [];
    
    for (let j = 0; j <= numPoints; j++) {
      const angle = (j / numPoints) * Math.PI * 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      
      const brightness = sampleBrightness(imageData, x, y);
      const adjusted = adjustBrightnessContrast(brightness, lightness, contrast);
      const strokeW = minWidth + (1 - adjusted) * (maxWidth - minWidth);
      points.push({ x, y, width: strokeW });
    }

    // Group segments
    let seg = { pts: [points[0]], w: points[0].width };
    const segs: typeof seg[] = [];
    for (let j = 1; j < points.length; j++) {
      const p = points[j];
      if (Math.abs(p.width - seg.w) > 0.15 || seg.pts.length > 20) {
        segs.push(seg);
        seg = { pts: [seg.pts[seg.pts.length - 1]], w: p.width };
      }
      seg.pts.push(p);
    }
    segs.push(seg);

    for (const s of segs) {
      if (s.pts.length < 2) continue;
      let d = `M${s.pts[0].x.toFixed(1)},${s.pts[0].y.toFixed(1)}`;
      for (let k = 1; k < s.pts.length; k++) {
        d += `L${s.pts[k].x.toFixed(1)},${s.pts[k].y.toFixed(1)}`;
      }
      pathElements.push(`<path d="${d}" fill="none" stroke="black" stroke-width="${s.w.toFixed(2)}" stroke-linecap="round"/>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${pathElements.join('\n')}</g>
</svg>`;
}

// ============ 3D ILLUSION / EMBOSS ============

export function generate3DIllusion(imageData: ImageData, depth: number = 30, style: "emboss" | "lithophane" | "relief" = "emboss"): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  const d = new Uint8ClampedArray(src.length);
  // Initialize all alpha to 255
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  
  if (style === "emboss") {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (y === 0 || y === h - 1 || x === 0 || x === w - 1) {
          d[idx] = d[idx + 1] = d[idx + 2] = 128;
        } else {
          const tl = src[((y - 1) * w + (x - 1)) * 4];
          const br = src[((y + 1) * w + (x + 1)) * 4];
          let val = 128 + (br - tl) * (depth / 30);
          d[idx] = d[idx + 1] = d[idx + 2] = Math.max(0, Math.min(255, val));
        }
      }
    }
  } else if (style === "lithophane") {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const gray = src[idx];
        const left = x > 0 ? src[(y * w + (x - 1)) * 4] : gray;
        const right = x < w - 1 ? src[(y * w + (x + 1)) * 4] : gray;
        const up = y > 0 ? src[((y - 1) * w + x) * 4] : gray;
        const down = y < h - 1 ? src[((y + 1) * w + x) * 4] : gray;
        
        const nx = (left - right) / 255 * depth;
        const ny = (up - down) / 255 * depth;
        const nz = 1;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        
        const lightX = -0.5, lightY = -0.5, lightZ = 1;
        const dot = (nx / len * lightX + ny / len * lightY + nz / len * lightZ);
        const lighting = Math.max(0, Math.min(1, dot * 0.7 + 0.3));
        
        d[idx] = d[idx + 1] = d[idx + 2] = Math.round(lighting * 255);
      }
    }
  } else {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (y === 0 || y === h - 1 || x === 0 || x === w - 1) {
          d[idx] = d[idx + 1] = d[idx + 2] = src[idx];
        } else {
          const gray = src[idx];
          const tl = src[((y - 1) * w + (x - 1)) * 4];
          const br = src[((y + 1) * w + (x + 1)) * 4];
          const emboss = 128 + (br - tl) * (depth / 30);
          let val = (gray * 0.4 + emboss * 0.6);
          d[idx] = d[idx + 1] = d[idx + 2] = Math.max(0, Math.min(255, val));
        }
      }
    }
  }
  
  return new ImageData(d, w, h);
}

// ============ HISTOGRAM ============

export function getHistogram(imageData: ImageData): number[] {
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < imageData.data.length; i += 4) {
    const gray = Math.round(0.299 * imageData.data[i] + 0.587 * imageData.data[i + 1] + 0.114 * imageData.data[i + 2]);
    histogram[gray]++;
  }
  return histogram;
}

// Auto levels based on histogram
export function autoLevels(imageData: ImageData): ImageData {
  const histogram = getHistogram(imageData);
  const total = imageData.width * imageData.height;
  const clipPercent = 0.005;
  const clipCount = Math.floor(total * clipPercent);
  
  let minLevel = 0, maxLevel = 255;
  let count = 0;
  for (let i = 0; i < 256; i++) { count += histogram[i]; if (count > clipCount) { minLevel = i; break; } }
  count = 0;
  for (let i = 255; i >= 0; i--) { count += histogram[i]; if (count > clipCount) { maxLevel = i; break; } }
  
  const range = maxLevel - minLevel || 1;
  const d = new Uint8ClampedArray(imageData.data);
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      d[i + c] = Math.max(0, Math.min(255, Math.round(((d[i + c] - minLevel) / range) * 255)));
    }
  }
  return new ImageData(d, imageData.width, imageData.height);
}

// ============ UTILITY ============

export function imageDataToDataURL(imageData: ImageData, format: string = "image/png"): string {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL(format);
}

// CRC32 lookup table for PNG chunk checksums
const crc32Table = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crc32Table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function writeUint32BE(arr: Uint8Array, offset: number, val: number) {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

// Create PNG with correct pHYs chunk for DPI metadata
export function imageDataToPNGWithDPI(imageData: ImageData, dpi: number = 300): Blob {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(imageData, 0, 0);

  const dataUrl = canvas.toDataURL("image/png");
  const binary = atob(dataUrl.split(",")[1]);
  const pngBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) pngBytes[i] = binary.charCodeAt(i);

  // Build pHYs chunk: pixels per meter
  const ppm = Math.round(dpi / 0.0254);
  // chunk: 4 length + 4 type + 9 data + 4 crc = 21 bytes
  const physChunk = new Uint8Array(21);
  writeUint32BE(physChunk, 0, 9); // data length
  // "pHYs" type
  physChunk[4] = 0x70; physChunk[5] = 0x48; physChunk[6] = 0x59; physChunk[7] = 0x73;
  // X ppu
  writeUint32BE(physChunk, 8, ppm);
  // Y ppu
  writeUint32BE(physChunk, 12, ppm);
  // unit = meter
  physChunk[16] = 1;
  // CRC over type + data (bytes 4..16)
  const crcVal = crc32(physChunk.slice(4, 17));
  writeUint32BE(physChunk, 17, crcVal);

  // Find existing pHYs chunk and remove it, or find IDAT to insert before it
  // PNG structure: 8-byte signature, then chunks (4 len + 4 type + data + 4 crc)
  let insertPos = 8; // after signature
  let existingPhysStart = -1;
  let existingPhysEnd = -1;
  let pos = 8;
  while (pos < pngBytes.length - 8) {
    const chunkLen = (pngBytes[pos] << 24) | (pngBytes[pos + 1] << 16) | (pngBytes[pos + 2] << 8) | pngBytes[pos + 3];
    const type = String.fromCharCode(pngBytes[pos + 4], pngBytes[pos + 5], pngBytes[pos + 6], pngBytes[pos + 7]);
    const totalChunkSize = 4 + 4 + chunkLen + 4;
    if (type === "pHYs") {
      existingPhysStart = pos;
      existingPhysEnd = pos + totalChunkSize;
    }
    if (type === "IDAT" && insertPos === 8) {
      insertPos = pos; // insert pHYs right before first IDAT
    }
    pos += totalChunkSize;
  }

  // Remove existing pHYs if present
  let cleanPng = pngBytes;
  if (existingPhysStart >= 0) {
    cleanPng = new Uint8Array(pngBytes.length - (existingPhysEnd - existingPhysStart));
    cleanPng.set(pngBytes.slice(0, existingPhysStart));
    cleanPng.set(pngBytes.slice(existingPhysEnd), existingPhysStart);
    if (insertPos > existingPhysStart) {
      insertPos -= (existingPhysEnd - existingPhysStart);
    }
  }

  // Insert new pHYs chunk
  const result = new Uint8Array(cleanPng.length + 21);
  result.set(cleanPng.slice(0, insertPos));
  result.set(physChunk, insertPos);
  result.set(cleanPng.slice(insertPos), insertPos + 21);

  return new Blob([result], { type: "image/png" });
}

// Download with proper DPI-embedded PNG
export function downloadImageWithDPI(imageData: ImageData, dpi: number, filename: string) {
  const blob = imageDataToPNGWithDPI(imageData, dpi);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCanvasWithDPI(canvas: HTMLCanvasElement, dpi: number, filename: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  downloadImageWithDPI(imageData, dpi, filename);
}

export function downloadImage(dataUrl: string, filename: string = "laserhuis-processed.png") {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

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

export function downloadSVG(svgString: string, filename: string = "laserhuis-vector.svg") {
  const blob = new Blob([svgString], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  downloadImage(url, filename);
  URL.revokeObjectURL(url);
}

export function applyPhysicalSizeToSVG(svgString: string, widthPx: number, heightPx: number, dpi: number): string {
  const safeWidth = Math.max(1, Math.round(widthPx));
  const safeHeight = Math.max(1, Math.round(heightPx));
  const widthMm = ((safeWidth / dpi) * 25.4).toFixed(3);
  const heightMm = ((safeHeight / dpi) * 25.4).toFixed(3);

  return svgString.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
    const cleanedAttrs = attrs
      .replace(/\swidth="[^"]*"/i, "")
      .replace(/\sheight="[^"]*"/i, "")
      .replace(/\sviewBox="[^"]*"/i, "");

    return `<svg${cleanedAttrs} width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${safeWidth} ${safeHeight}">`;
  });
}

export function downloadSVGWithPhysicalSize(svgString: string, filename: string, widthPx: number, heightPx: number, dpi: number) {
  downloadSVG(applyPhysicalSizeToSVG(svgString, widthPx, heightPx, dpi), filename);
}

export function removeBackground(imageData: ImageData, tolerance: number = 30): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (r > 255 - tolerance && g > 255 - tolerance && b > 255 - tolerance) d[i + 3] = 0;
  }
  return new ImageData(d, imageData.width, imageData.height);
}

export function flipHorizontal(imageData: ImageData): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 4;
      const dstIdx = (y * w + (w - 1 - x)) * 4;
      d[dstIdx] = imageData.data[srcIdx]; d[dstIdx + 1] = imageData.data[srcIdx + 1];
      d[dstIdx + 2] = imageData.data[srcIdx + 2]; d[dstIdx + 3] = imageData.data[srcIdx + 3];
    }
  }
  return new ImageData(d, w, h);
}

export function flipVertical(imageData: ImageData): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 4;
      const dstIdx = ((h - 1 - y) * w + x) * 4;
      d[dstIdx] = imageData.data[srcIdx]; d[dstIdx + 1] = imageData.data[srcIdx + 1];
      d[dstIdx + 2] = imageData.data[srcIdx + 2]; d[dstIdx + 3] = imageData.data[srcIdx + 3];
    }
  }
  return new ImageData(d, w, h);
}

export function resizeImageData(imageData: ImageData, newWidth: number, newHeight: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width; canvas.height = imageData.height;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(imageData, 0, 0);
  const canvas2 = document.createElement("canvas");
  canvas2.width = newWidth; canvas2.height = newHeight;
  const ctx2 = canvas2.getContext("2d")!;
  ctx2.drawImage(canvas, 0, 0, newWidth, newHeight);
  return ctx2.getImageData(0, 0, newWidth, newHeight);
}

export function rotateImageData(imageData: ImageData, degrees: 90 | 180 | 270): ImageData {
  const w = imageData.width, h = imageData.height;
  const src = imageData.data;
  let dstW: number, dstH: number;
  if (degrees === 180) { dstW = w; dstH = h; }
  else { dstW = h; dstH = w; }
  const d = new Uint8ClampedArray(dstW * dstH * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      let dx: number, dy: number;
      if (degrees === 90) { dx = h - 1 - y; dy = x; }
      else if (degrees === 270) { dx = y; dy = w - 1 - x; }
      else { dx = w - 1 - x; dy = h - 1 - y; }
      const di = (dy * dstW + dx) * 4;
      d[di] = src[si]; d[di + 1] = src[si + 1]; d[di + 2] = src[si + 2]; d[di + 3] = src[si + 3];
    }
  }
  return new ImageData(d, dstW, dstH);
}

export function pixelateImageData(imageData: ImageData, blockSize: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data);
  const bs = Math.max(1, Math.round(blockSize));
  for (let y = 0; y < h; y += bs) {
    for (let x = 0; x < w; x += bs) {
      let r = 0, g = 0, b = 0, count = 0;
      for (let dy = 0; dy < bs && y + dy < h; dy++) {
        for (let dx = 0; dx < bs && x + dx < w; dx++) {
          const i = ((y + dy) * w + (x + dx)) * 4;
          r += imageData.data[i]; g += imageData.data[i + 1]; b += imageData.data[i + 2];
          count++;
        }
      }
      const ar = Math.round(r / count), ag = Math.round(g / count), ab = Math.round(b / count);
      for (let dy = 0; dy < bs && y + dy < h; dy++) {
        for (let dx = 0; dx < bs && x + dx < w; dx++) {
          const i = ((y + dy) * w + (x + dx)) * 4;
          d[i] = ar; d[i + 1] = ag; d[i + 2] = ab; d[i + 3] = 255;
        }
      }
    }
  }
  return new ImageData(d, w, h);
}

export function vignetteImageData(imageData: ImageData, strength: number, feather: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const d = new Uint8ClampedArray(imageData.data);
  const cx = w / 2, cy = h / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);
  const innerR = maxDist * (1 - feather / 100);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      let factor = 1;
      if (dist > innerR) {
        factor = 1 - Math.min(1, ((dist - innerR) / (maxDist - innerR + 1)) * (strength / 100));
      }
      const i = (y * w + x) * 4;
      d[i] = Math.round(d[i] * factor);
      d[i + 1] = Math.round(d[i + 1] * factor);
      d[i + 2] = Math.round(d[i + 2] * factor);
    }
  }
  return new ImageData(d, w, h);
}

export function sketchEffect(imageData: ImageData, radius: number, blend: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const gray = processImage(imageData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false });
  const inverted = processImage(gray, { ...DEFAULT_OPTIONS, invert: true, grayscale: false, ditherEnabled: false });
  const blurred = processImage(inverted, { ...DEFAULT_OPTIONS, blur: radius, grayscale: false, ditherEnabled: false });
  const d = new Uint8ClampedArray(w * h * 4);
  const blendF = Math.max(0, Math.min(1, blend / 100));
  for (let i = 0; i < w * h; i++) {
    const gi = gray.data[i * 4];
    const bi = blurred.data[i * 4];
    const dodge = bi < 255 ? Math.min(255, Math.round((gi / (255 - bi)) * 255)) : 255;
    const v = Math.round(gi * (1 - blendF) + dodge * blendF);
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

export function woodBurnPreview(imageData: ImageData, intensity: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const gray = processImage(imageData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false });
  const d = new Uint8ClampedArray(w * h * 4);
  const warmth = Math.max(0, Math.min(100, intensity)) / 100;
  for (let i = 0; i < w * h; i++) {
    const v = gray.data[i * 4] / 255;
    const burned = 1 - (1 - v) * warmth;
    d[i * 4] = Math.round(burned * 210 + (1 - burned) * 60);
    d[i * 4 + 1] = Math.round(burned * 180 + (1 - burned) * 30);
    d[i * 4 + 2] = Math.round(burned * 120 + (1 - burned) * 10);
    d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

export function stencilEffect(imageData: ImageData, threshold: number, erode: number, dilate: number): ImageData {
  let result = processImage(imageData, {
    ...DEFAULT_OPTIONS,
    grayscale: true,
    ditherEnabled: false,
    threshold,
    posterize: 2,
    contrast: 40,
    erode,
    dilate,
  });
  return result;
}

export function laserPowerMap(imageData: ImageData, minPower: number, maxPower: number, gamma: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const gray = processImage(imageData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, gamma });
  const d = new Uint8ClampedArray(w * h * 4);
  const range = maxPower - minPower;
  for (let i = 0; i < w * h; i++) {
    const normalizedGray = gray.data[i * 4] / 255;
    const power = minPower + normalizedGray * range;
    const mapped = Math.round((power / 100) * 255);
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = mapped; d[i * 4 + 3] = 255;
  }
  return new ImageData(d, w, h);
}

export function generateWaveformSVG(imageData: ImageData, opts: {
  rows?: number; amplitude?: number; frequency?: number;
  minStroke?: number; maxStroke?: number; lightness?: number; contrast?: number;
} = {}): string {
  const { rows = 60, amplitude = 8, frequency = 1, minStroke = 0.3, maxStroke = 2, lightness = 0, contrast = 0 } = opts;
  const w = imageData.width, h = imageData.height;
  const rowSpacing = h / rows;
  const paths: string[] = [];
  for (let row = 0; row < rows; row++) {
    const baseY = (row + 0.5) * rowSpacing;
    const points: string[] = [];
    const numSamples = Math.min(w, 400);
    const step = w / numSamples;
    for (let si = 0; si <= numSamples; si++) {
      const x = si * step;
      const brightness = sampleBrightness(imageData, x, baseY);
      const adj = adjustBrightnessContrast(brightness, lightness, contrast);
      const darkVal = 1 - adj;
      const waveOffset = Math.sin((si / numSamples) * Math.PI * 2 * frequency * (w / 100)) * amplitude * darkVal;
      const y = baseY + waveOffset;
      points.push(si === 0 ? `M${x.toFixed(1)},${y.toFixed(1)}` : `L${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const brightness = sampleBrightness(imageData, w / 2, baseY);
    const adj = adjustBrightnessContrast(brightness, lightness, contrast);
    const sw = (minStroke + (1 - adj) * (maxStroke - minStroke)).toFixed(2);
    paths.push(`<path d="${points.join('')}" fill="none" stroke="black" stroke-width="${sw}" stroke-linecap="round"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${paths.join('\n')}</g>
</svg>`;
}

export function generateZigZagSVG(imageData: ImageData, opts: {
  rows?: number; zigWidth?: number; minStroke?: number; maxStroke?: number;
  lightness?: number; contrast?: number;
} = {}): string {
  const { rows = 60, zigWidth = 6, minStroke = 0.3, maxStroke = 2.5, lightness = 0, contrast = 0 } = opts;
  const w = imageData.width, h = imageData.height;
  const rowSpacing = h / rows;
  const paths: string[] = [];
  for (let row = 0; row < rows; row++) {
    const baseY = (row + 0.5) * rowSpacing;
    const halfH = rowSpacing * 0.45;
    const numZigs = Math.ceil(w / zigWidth);
    const pts: string[] = [];
    for (let z = 0; z <= numZigs; z++) {
      const x = z * zigWidth;
      const brightness = sampleBrightness(imageData, x, baseY);
      const adj = adjustBrightnessContrast(brightness, lightness, contrast);
      const amp = (1 - adj) * halfH;
      const y = baseY + (z % 2 === 0 ? -amp : amp);
      pts.push(z === 0 ? `M${x.toFixed(1)},${y.toFixed(1)}` : `L${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const brightness = sampleBrightness(imageData, w / 2, baseY);
    const adj = adjustBrightnessContrast(brightness, lightness, contrast);
    const sw = (minStroke + (1 - adj) * (maxStroke - minStroke)).toFixed(2);
    paths.push(`<path d="${pts.join('')}" fill="none" stroke="black" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="miter"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${paths.join('\n')}</g>
</svg>`;
}

export function generateFillHatchSVG(imageData: ImageData, opts: {
  spacing?: number; angle?: number; threshold?: number;
} = {}): string {
  const { spacing = 3, angle = 0, threshold = 128 } = opts;
  const w = imageData.width, h = imageData.height;
  const rad = (angle * Math.PI) / 180;
  const cosA = Math.cos(rad), sinA = Math.sin(rad);
  const diagonal = Math.sqrt(w * w + h * h);
  const numLines = Math.ceil(diagonal / spacing);
  const lines: string[] = [];
  for (let i = -numLines; i <= numLines; i++) {
    const offset = i * spacing;
    const ox = -sinA * offset + w / 2;
    const oy = cosA * offset + h / 2;
    let inSeg = false;
    let startX = 0, startY = 0;
    const totalSteps = Math.ceil(diagonal * 2);
    for (let t = -diagonal; t <= diagonal; t += 1) {
      const x = ox + cosA * t;
      const y = oy + sinA * t;
      if (x < 0 || x >= w || y < 0 || y >= h) {
        if (inSeg) {
          lines.push(`<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${(ox + cosA * (t - 1)).toFixed(1)}" y2="${(oy + sinA * (t - 1)).toFixed(1)}" stroke="black" stroke-width="0.5"/>`);
          inSeg = false;
        }
        continue;
      }
      const ix = Math.round(x), iy = Math.round(y);
      const gray = imageData.data[(iy * w + ix) * 4];
      if (gray < threshold && !inSeg) { inSeg = true; startX = x; startY = y; }
      else if (gray >= threshold && inSeg) {
        lines.push(`<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="black" stroke-width="0.5"/>`);
        inSeg = false;
      }
    }
    if (inSeg) {
      const t = diagonal;
      lines.push(`<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${(ox + cosA * t).toFixed(1)}" y2="${(oy + sinA * t).toFixed(1)}" stroke="black" stroke-width="0.5"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<g>${lines.join('\n')}</g>
</svg>`;
}

export function tileRepeatImageData(imageData: ImageData, tilesX: number, tilesY: number): ImageData {
  const w = imageData.width, h = imageData.height;
  const cols = Math.max(1, Math.round(tilesX));
  const rows = Math.max(1, Math.round(tilesY));
  const newW = w * cols, newH = h * rows;
  const canvas = document.createElement("canvas");
  canvas.width = newW; canvas.height = newH;
  const ctx = canvas.getContext("2d")!;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w; srcCanvas.height = h;
  srcCanvas.getContext("2d")!.putImageData(imageData, 0, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.drawImage(srcCanvas, c * w, r * h);
    }
  }
  return ctx.getImageData(0, 0, newW, newH);
}

export function portraitOptimize(imageData: ImageData, skinProtect: number, clarity: number): ImageData {
  let result = processImage(imageData, {
    ...DEFAULT_OPTIONS,
    grayscale: true,
    ditherEnabled: false,
    noiseReduction: Math.round(skinProtect * 0.4),
    highlightProtection: Math.round(skinProtect * 0.8),
    shadowDetail: 20,
    unsharpRadius: clarity > 0 ? 1.5 : 0,
    unsharpAmount: clarity * 2,
    midtoneBalance: -10,
    brightness: 5,
    contrast: 15,
  });
  return result;
}

export function removeDarkBackground(imageData: ImageData, tolerance: number = 30): ImageData {
  const d = new Uint8ClampedArray(imageData.data);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (r < tolerance && g < tolerance && b < tolerance) d[i + 3] = 0;
  }
  return new ImageData(d, imageData.width, imageData.height);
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
