// Client-side image analysis — no AI tokens needed, pure histogram math
// Extended with smart dithering defaults to avoid harsh results

import { getImageData } from "./imageProcessing";

export interface ImageAnalysis {
  meanBrightness: number;    // 0-255
  stdDevBrightness: number;  // 0-127
  dynamicRange: number;      // 0-255
  darkPercent: number;       // 0-100 % of pixels below 64
  lightPercent: number;      // 0-100 % of pixels above 192
  midPercent: number;        // 0-100
  isHighKey: boolean;
  isLowKey: boolean;
  isLowContrast: boolean;
  isHighContrast: boolean;
  suggestedBrightness: number;
  suggestedContrast: number;
  suggestedGamma: number;
  suggestedThreshold: number;
  suggestedSharpness: number;
  // Extended dithering suggestions
  suggestedDitherStrength: number;   // softer for portraits, stronger for line art
  suggestedNoiseReduction: number;   // pre-dither cleanup
  suggestedMidtoneBalance: number;
  suggestedHighlightProtection: number;
  suggestedShadowDetail: number;
  hasDetail: boolean;      // true if image has fine detail
  isPortrait: boolean;     // rough heuristic: skin-tone dominant + centered detail
  edgeDensity: number;     // 0-100 how "busy" the image is
}

export function analyzeImage(img: HTMLImageElement): ImageAnalysis {
  const imgData = getImageData(img, 400); // smaller for speed
  const d = imgData.data;
  const w = imgData.width, h = imgData.height;
  const total = w * h;

  // Build luminance histogram
  const hist = new Uint32Array(256);
  let skinToneCount = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    hist[lum]++;
    // Simple skin tone detection (HSL-like heuristic)
    if (r > 95 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 15 && r - b > 15) {
      skinToneCount++;
    }
  }

  // Stats
  let sum = 0, darkCount = 0, lightCount = 0;
  for (let i = 0; i < 256; i++) {
    sum += i * hist[i];
    if (i < 64) darkCount += hist[i];
    if (i > 192) lightCount += hist[i];
  }
  const mean = sum / total;

  let variance = 0;
  for (let i = 0; i < 256; i++) {
    variance += hist[i] * (i - mean) * (i - mean);
  }
  const stdDev = Math.sqrt(variance / total);

  // Find actual range (5th-95th percentile)
  let low = 0, high = 255, cumulative = 0;
  for (let i = 0; i < 256; i++) {
    cumulative += hist[i];
    if (cumulative >= total * 0.05 && low === 0) low = i;
    if (cumulative >= total * 0.95) { high = i; break; }
  }
  const dynamicRange = high - low;

  const darkPercent = (darkCount / total) * 100;
  const lightPercent = (lightCount / total) * 100;
  const midPercent = 100 - darkPercent - lightPercent;

  const isHighKey = mean > 180;
  const isLowKey = mean < 80;
  const isLowContrast = stdDev < 40;
  const isHighContrast = stdDev > 80;

  // Edge density: count edge pixels using simple gradient
  let edgeCount = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      const gx = Math.abs(d[idx] - d[(y * w + x + 1) * 4]);
      const gy = Math.abs(d[idx] - d[((y + 1) * w + x) * 4]);
      if (gx + gy > 30) edgeCount++;
    }
  }
  const edgeDensity = Math.min(100, Math.round((edgeCount / total) * 200));
  const hasDetail = edgeDensity > 30;
  const isPortrait = (skinToneCount / total) > 0.15;

  // Smart suggestions
  let suggestedBrightness = 0;
  let suggestedContrast = 0;
  let suggestedGamma = 1.0;
  let suggestedThreshold = 128;
  let suggestedSharpness = 20;

  // Brightness: pull toward midrange gently
  if (mean < 100) suggestedBrightness = Math.round((128 - mean) * 0.25);
  else if (mean > 160) suggestedBrightness = Math.round((128 - mean) * 0.25);

  // Contrast: moderate boost if low
  if (isLowContrast) suggestedContrast = Math.round((60 - stdDev) * 0.6);
  else if (isHighContrast) suggestedContrast = Math.round((60 - stdDev) * 0.2);

  // Gamma: correct skew gently
  if (isLowKey) suggestedGamma = 0.75 + (mean / 255) * 0.5;
  else if (isHighKey) suggestedGamma = 1.0 + ((mean - 128) / 255) * 0.6;
  suggestedGamma = Math.round(suggestedGamma * 100) / 100;

  // Threshold: use Otsu-like approach (mean weighted)
  suggestedThreshold = Math.round(mean * 0.95 + 128 * 0.05);

  // Sharpness: lower for portraits, higher for detail
  if (isPortrait) suggestedSharpness = 10;
  else if (hasDetail) suggestedSharpness = 25;
  else if (isHighContrast) suggestedSharpness = 8;
  else if (isLowContrast) suggestedSharpness = 30;

  // DITHERING-SPECIFIC suggestions
  // Reduce strength for portraits and smooth images to avoid harsh results
  let suggestedDitherStrength = 80;
  if (isPortrait) suggestedDitherStrength = 55;
  else if (edgeDensity < 20) suggestedDitherStrength = 65; // smooth image
  else if (edgeDensity > 60) suggestedDitherStrength = 90; // busy/detailed

  // Noise reduction before dithering
  let suggestedNoiseReduction = 0;
  if (isPortrait) suggestedNoiseReduction = 35;
  else if (edgeDensity < 15) suggestedNoiseReduction = 20;
  else if (stdDev > 70) suggestedNoiseReduction = 10;

  // Midtone balance
  let suggestedMidtoneBalance = 0;
  if (isLowKey) suggestedMidtoneBalance = 10;
  else if (isHighKey) suggestedMidtoneBalance = -10;

  // Highlight / shadow protection
  let suggestedHighlightProtection = 0;
  let suggestedShadowDetail = 0;
  if (lightPercent > 30) suggestedHighlightProtection = 30;
  if (darkPercent > 30) suggestedShadowDetail = 30;
  if (isPortrait) {
    suggestedHighlightProtection = Math.max(suggestedHighlightProtection, 20);
    suggestedShadowDetail = Math.max(suggestedShadowDetail, 15);
  }

  return {
    meanBrightness: Math.round(mean),
    stdDevBrightness: Math.round(stdDev),
    dynamicRange,
    darkPercent: Math.round(darkPercent),
    lightPercent: Math.round(lightPercent),
    midPercent: Math.round(midPercent),
    isHighKey,
    isLowKey,
    isLowContrast,
    isHighContrast,
    suggestedBrightness,
    suggestedContrast,
    suggestedGamma,
    suggestedThreshold,
    suggestedSharpness,
    suggestedDitherStrength,
    suggestedNoiseReduction,
    suggestedMidtoneBalance,
    suggestedHighlightProtection,
    suggestedShadowDetail,
    hasDetail,
    isPortrait,
    edgeDensity,
  };
}
