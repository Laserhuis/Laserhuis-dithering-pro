// Client-side image analysis — no AI tokens needed, pure histogram math
// Extended with smart dithering defaults to avoid harsh results

import { analyzeImage as liveAnalyze } from "./engine/liveEngine.js";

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
  suggestedDotGain: number;
  suggestedAdaptiveDithering: boolean;
  suggestedGreenNoiseSize: number;
  recommendedMaterialId: string;
}

// Same heuristics as the live site (engine/liveEngine.js, function Xo).
export const analyzeImage: (img: HTMLImageElement) => ImageAnalysis = liveAnalyze;
