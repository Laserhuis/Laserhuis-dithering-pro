import Layout from "@/components/Layout";
import ImageUpload from "@/components/ImageUpload";
import UsageBanner from "@/components/UsageBanner";
import ImageSizeControls from "@/components/ImageSizeControls";
import ToolAbout from "@/components/ToolAbout";
import { SliderControl } from "@/components/advanced/Controls";
import { useState, useCallback, useEffect, useRef } from "react";
import { Download, Loader as Loader2, ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { canProcess, recordUsage } from "@/lib/usageLimit";
import { showUpgradeNudge } from "@/lib/upgradeNudge";
import { analyzeImage } from "@/lib/imageAnalysis";
import { SLIDER_TOOLTIPS } from "@/lib/sliderTooltips";
import {
  getImageData, getImageDataAtSize, processImage, imageDataToDataURL, downloadImageWithDPI, downloadSVGWithPhysicalSize,
  removeBackground, flipHorizontal, flipVertical, resizeImageData,
  imageToSVG, generate3DIllusion, autoLevels,
  generateSpiralSVG, generateParallelLinesSVG, generateConcentricDotsSVG, generateConcentricRingsSVG,
  rotateImageData, pixelateImageData, vignetteImageData, sketchEffect, woodBurnPreview,
  stencilEffect, laserPowerMap, generateWaveformSVG, generateZigZagSVG, generateFillHatchSVG,
  tileRepeatImageData, portraitOptimize, removeDarkBackground,
  type ProcessingOptions, DEFAULT_OPTIONS,
} from "@/lib/imageProcessing";

interface ToolDef {
  name: string;
  description: string;
  process: (imgData: ImageData, params?: Record<string, number>) => ImageData | string;
  params?: { key: string; label: string; min: number; max: number; step: number; default: number }[];
  outputType?: "svg";
}

const TOOLS: Record<string, ToolDef> = {
  upscale: {
    name: "AI Upscale",
    description: "Upscale your image 2× with smart interpolation for sharper laser engravings.",
    process: (imgData, p) => {
      const scale = p?.scale ?? 2;
      let result = resizeImageData(imgData, Math.round(imgData.width * scale), Math.round(imgData.height * scale));
      if ((p?.sharpness ?? 0) > 0) result = processImage(result, { ...DEFAULT_OPTIONS, sharpness: p?.sharpness ?? 30, grayscale: false, ditherEnabled: false });
      return result;
    },
    params: [
      { key: "scale", label: "Scale Factor", min: 1, max: 4, step: 0.5, default: 2 },
      { key: "sharpness", label: "Post-Sharpen", min: 0, max: 100, step: 1, default: 30 },
    ],
  },
  "background-removal": {
    name: "Background Removal",
    description: "Remove white/light backgrounds from your image instantly.",
    process: (imgData, p) => removeBackground(imgData, p?.tolerance ?? 40),
    params: [
      { key: "tolerance", label: "Tolerance", min: 5, max: 100, step: 5, default: 40 },
    ],
  },
  dithering: {
    name: "Floyd-Steinberg Dithering",
    description: "Apply Floyd-Steinberg error-diffusion dithering optimized for diode laser engraving.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "floyd-steinberg", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  halftone: {
    name: "Halftone Dots",
    description: "Convert to halftone dot pattern (AM screening) for stunning laser engravings.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "halftone-dot", dotSize: p?.dotSize ?? 3, angle: p?.angle ?? 45, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "dotSize", label: "Dot Size", min: 1, max: 12, step: 0.5, default: 3 },
      { key: "angle", label: "Angle", min: 0, max: 180, step: 1, default: 45 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "halftone-lines": {
    name: "Halftone Lines",
    description: "Line-based halftone screening for engraving.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "halftone-line", lineSpacing: p?.spacing ?? 4, angle: p?.angle ?? 0, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "spacing", label: "Line Spacing", min: 1, max: 24, step: 0.5, default: 4 },
      { key: "angle", label: "Angle", min: 0, max: 180, step: 1, default: 0 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "auto-levels": {
    name: "Auto Levels",
    description: "Automatically stretch histogram for optimal brightness and contrast.",
    process: (imgData, p) => {
      let result = autoLevels(imgData);
      if ((p?.brightness ?? 0) !== 0 || (p?.contrast ?? 0) !== 0)
        result = processImage(result, { ...DEFAULT_OPTIONS, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, grayscale: false, ditherEnabled: false });
      return result;
    },
    params: [
      { key: "brightness", label: "Fine Brightness", min: -50, max: 50, step: 1, default: 0 },
      { key: "contrast", label: "Fine Contrast", min: -50, max: 50, step: 1, default: 0 },
    ],
  },
  sharpen: {
    name: "Sharpen",
    description: "Enhance edge detail for cleaner laser results.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, sharpness: p?.amount ?? 80, grayscale: false, ditherEnabled: false }),
    params: [{ key: "amount", label: "Amount", min: 0, max: 100, step: 1, default: 80 }],
  },
  "unsharp-mask": {
    name: "Unsharp Mask",
    description: "Professional sharpening with separate radius and amount controls.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, unsharpRadius: p?.radius ?? 2, unsharpAmount: p?.amount ?? 150, grayscale: false, ditherEnabled: false }),
    params: [
      { key: "radius", label: "Radius", min: 0.25, max: 10, step: 0.25, default: 2 },
      { key: "amount", label: "Amount %", min: 50, max: 300, step: 5, default: 150 },
    ],
  },
  "noise-reduction": {
    name: "Noise Reduction",
    description: "Clean up image noise before dithering for cleaner engravings.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, noiseReduction: p?.strength ?? 50, grayscale: false, ditherEnabled: false }),
    params: [{ key: "strength", label: "Strength", min: 10, max: 100, step: 5, default: 50 }],
  },
  grayscale: {
    name: "Grayscale",
    description: "Convert your image to grayscale using perceptual luminance weighting.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, gamma: p?.gamma ?? 1.0 }),
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "gamma", label: "Gamma", min: 0.2, max: 3.0, step: 0.05, default: 1.0 },
    ],
  },
  invert: {
    name: "Invert",
    description: "Invert colors for materials that engrave light-on-dark.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, invert: true, grayscale: p?.grayscale === 1, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "grayscale", label: "Grayscale (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  "edge-detection": {
    name: "Edge Detection",
    description: "Extract outlines using Sobel operator for line-art style engravings.",
    process: (imgData, p) => {
      let result = processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, edgeDetection: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 });
      if ((p?.invert ?? 1) === 1) result = processImage(result, { ...DEFAULT_OPTIONS, invert: true, grayscale: false, ditherEnabled: false });
      return result;
    },
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "invert", label: "Invert (1=on)", min: 0, max: 1, step: 1, default: 1 },
    ],
  },
  "line-drawing": {
    name: "Line Drawing",
    description: "Extract clean line art from photographs with adjustable line thickness.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, lineArtMode: true, lineArtThickness: p?.thickness ?? 2, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "thickness", label: "Line Thickness", min: 1, max: 5, step: 0.5, default: 2 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "svg-trace": {
    name: "SVG Contour Trace",
    description: "Convert your image to SVG vector contours for cutting or engraving paths.",
    process: (imgData, p) => imageToSVG(processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, edgeDetection: true, ditherEnabled: false, contrast: p?.contrast ?? 0 }), "trace"),
    outputType: "svg",
    params: [
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "svg-stipple": {
    name: "SVG Stipple",
    description: "Convert to stippled SVG artwork with variable dot sizes.",
    process: (imgData, p) => imageToSVG(processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }), "stipple"),
    outputType: "svg",
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "spiral-art": {
    name: "Spiral Line Art",
    description: "Convert image to a single continuous spiral where line thickness maps to brightness.",
    process: (imgData, p) => generateSpiralSVG(imgData, {
      rings: p?.rings ?? 80, minWidth: p?.minWidth ?? 0.3, maxWidth: p?.maxWidth ?? 4,
      lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "rings", label: "Spiral Turns", min: 20, max: 200, step: 1, default: 80 },
      { key: "minWidth", label: "Min Line Width", min: 0.1, max: 2, step: 0.05, default: 0.3 },
      { key: "maxWidth", label: "Max Line Width", min: 1, max: 8, step: 0.1, default: 4 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "parallel-lines-art": {
    name: "Parallel Lines Art",
    description: "Variable-thickness parallel lines that form an image — ideal for laser cutting.",
    process: (imgData, p) => generateParallelLinesSVG(imgData, {
      spacing: p?.spacing ?? 4, minWidth: p?.minWidth ?? 0.2, maxWidth: p?.maxWidth ?? 3.5,
      angle: p?.angle ?? 0, lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "spacing", label: "Line Spacing", min: 2, max: 20, step: 0.5, default: 4 },
      { key: "minWidth", label: "Min Line Width", min: 0.05, max: 2, step: 0.05, default: 0.2 },
      { key: "maxWidth", label: "Max Line Width", min: 1, max: 8, step: 0.1, default: 3.5 },
      { key: "angle", label: "Angle (°)", min: 0, max: 180, step: 1, default: 0 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "dot-art": {
    name: "Dot Grid Art",
    description: "Variable-size dot grid — darker areas get larger dots. SVG for laser engraving/cutting.",
    process: (imgData, p) => generateConcentricDotsSVG(imgData, {
      spacing: p?.spacing ?? 5, minSize: p?.minSize ?? 0.2, maxSize: p?.maxSize ?? 2.5,
      lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "spacing", label: "Dot Spacing", min: 2, max: 15, step: 0.5, default: 5 },
      { key: "minSize", label: "Min Dot Size", min: 0.05, max: 1, step: 0.05, default: 0.2 },
      { key: "maxSize", label: "Max Dot Size", min: 0.5, max: 6, step: 0.1, default: 2.5 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "concentric-rings": {
    name: "Concentric Rings Art",
    description: "Concentric circular rings with variable stroke width for laser cutting.",
    process: (imgData, p) => generateConcentricRingsSVG(imgData, {
      rings: p?.rings ?? 60, minWidth: p?.minWidth ?? 0.3, maxWidth: p?.maxWidth ?? 4,
      lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "rings", label: "Number of Rings", min: 15, max: 150, step: 1, default: 60 },
      { key: "minWidth", label: "Min Line Width", min: 0.1, max: 2, step: 0.05, default: 0.3 },
      { key: "maxWidth", label: "Max Line Width", min: 1, max: 8, step: 0.1, default: 4 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  crosshatch: {
    name: "Crosshatch",
    description: "Pen-and-ink crosshatch dithering for artistic engravings.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "crosshatch", lineSpacing: p?.spacing ?? 4, threshold: p?.threshold ?? 128, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "spacing", label: "Line Spacing", min: 2, max: 16, step: 0.5, default: 4 },
      { key: "threshold", label: "Threshold", min: 50, max: 200, step: 1, default: 128 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  spiral: {
    name: "Spiral Dither",
    description: "Concentric spiral dithering pattern.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "spiral", dotSize: p?.size ?? 3, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "size", label: "Cell Size", min: 1, max: 10, step: 0.5, default: 3 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  voronoi: {
    name: "Voronoi Stipple",
    description: "Organic stipple dot placement based on image brightness.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "voronoi", dotSize: p?.size ?? 3, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "size", label: "Dot Size", min: 1, max: 10, step: 0.5, default: 3 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  riemersma: {
    name: "Riemersma Dither",
    description: "Hilbert curve-based error diffusion for unique textures.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "riemersma", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "atkinson": {
    name: "Atkinson Dither",
    description: "Classic Atkinson dithering that preserves highlights — ideal for portraits on wood.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "atkinson", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  "jarvis": {
    name: "Jarvis-Judice-Ninke",
    description: "Smooth gradient dithering with wide error distribution — great for detailed engravings.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "jarvis", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  stucki: {
    name: "Stucki Dither",
    description: "High-quality error diffusion with smooth tonal transitions.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "stucki", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  sierra: {
    name: "Sierra Dither",
    description: "Fast error diffusion with good detail preservation.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "sierra", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  burkes: {
    name: "Burkes Dither",
    description: "Balanced speed and quality error diffusion.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "burkes", threshold: p?.threshold ?? 128, ditherStrength: p?.strength ?? 100, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, dotGain: p?.dotGain ?? 0, adaptiveDithering: (p?.adaptive ?? 0) >= 1 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "strength", label: "Strength", min: 5, max: 100, step: 1, default: 100 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "adaptive", label: "Adaptive (1=on)", min: 0, max: 1, step: 1, default: 0 },
    ],
  },
  threshold: {
    name: "Threshold (Binary)",
    description: "Hard black/white cutoff — essential for laser cutting paths and clean line work.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, threshold: p?.threshold ?? 128, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, posterize: 2 }),
    params: [
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  morphological: {
    name: "Morphological Clean",
    description: "Erode and dilate to clean up edges and remove noise from binary images.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, erode: p?.erode ?? 1, dilate: p?.dilate ?? 1, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "erode", label: "Erode", min: 0, max: 5, step: 1, default: 1 },
      { key: "dilate", label: "Dilate", min: 0, max: 5, step: 1, default: 1 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "gamma-correct": {
    name: "Gamma Correction",
    description: "Fine-tune midtone brightness curve — critical for matching laser power response.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, gamma: p?.gamma ?? 1.0, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "gamma", label: "Gamma", min: 0.2, max: 3.0, step: 0.05, default: 1.0 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  curves: {
    name: "Curves Adjust",
    description: "Fine control over shadow, midtone, and highlight regions independently.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, curveShadows: p?.shadows ?? 0, curveMidtones: p?.midtones ?? 0, curveHighlights: p?.highlights ?? 0 }),
    params: [
      { key: "shadows", label: "Shadows", min: -100, max: 100, step: 1, default: 0 },
      { key: "midtones", label: "Midtones", min: -100, max: 100, step: 1, default: 0 },
      { key: "highlights", label: "Highlights", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "blue-noise": {
    name: "Blue Noise Dither",
    description: "Organic, film-like grain pattern — natural-looking without visible patterns.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "blue-noise", brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "green-noise": {
    name: "Green Noise Dither",
    description: "Clustered, robust grain that holds up on difficult materials — fewer isolated dots, less bleeding on wood, leather and cork.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "green-noise", greenNoiseSize: p?.cluster ?? 2, dotGain: p?.dotGain ?? 0, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "cluster", label: "Cluster Size", min: 1, max: 8, step: 0.5, default: 2 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "halftone-hex": {
    name: "Hexagonal Halftone",
    description: "Honeycomb-grid halftone dots — denser packing than square halftone for smoother tones and a premium engraved look.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "halftone-hex", dotSize: p?.dotSize ?? 3, angle: p?.angle ?? 0, dotGain: p?.dotGain ?? 0, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "dotSize", label: "Dot Size", min: 1, max: 12, step: 0.5, default: 3 },
      { key: "angle", label: "Angle", min: 0, max: 180, step: 1, default: 0 },
      { key: "dotGain", label: "Dot Gain %", min: 0, max: 50, step: 1, default: 0 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "bayer-dither": {
    name: "Bayer Ordered Dither",
    description: "Classic ordered dither with configurable matrix size (2×2 to 16×16).",
    process: (imgData, p) => {
      const size = p?.size ?? 4;
      const nearest = [2, 4, 8, 16].reduce((a, b) => (Math.abs(b - size) < Math.abs(a - size) ? b : a));
      const algo = (`bayer${nearest}`) as "bayer2" | "bayer4" | "bayer8" | "bayer16";
      return processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: algo, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 });
    },
    params: [
      { key: "size", label: "Matrix Size", min: 2, max: 16, step: 2, default: 4 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "flip-h": {
    name: "Flip Horizontal",
    description: "Mirror image horizontally.",
    process: (imgData, p) => {
      let result = flipHorizontal(imgData);
      if ((p?.brightness ?? 0) !== 0 || (p?.contrast ?? 0) !== 0)
        result = processImage(result, { ...DEFAULT_OPTIONS, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, grayscale: false, ditherEnabled: false });
      return result;
    },
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "flip-v": {
    name: "Flip Vertical",
    description: "Flip image vertically.",
    process: (imgData, p) => {
      let result = flipVertical(imgData);
      if ((p?.brightness ?? 0) !== 0 || (p?.contrast ?? 0) !== 0)
        result = processImage(result, { ...DEFAULT_OPTIONS, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, grayscale: false, ditherEnabled: false });
      return result;
    },
    params: [
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  posterize: {
    name: "Posterize",
    description: "Reduce color levels for bold, graphic-style engravings.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, posterize: p?.levels ?? 4, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }),
    params: [
      { key: "levels", label: "Levels", min: 2, max: 16, step: 1, default: 4 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  blur: {
    name: "Blur",
    description: "Apply blur for smoother gradients before dithering.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, blur: p?.radius ?? 3, grayscale: false, ditherEnabled: false }),
    params: [{ key: "radius", label: "Radius", min: 0.5, max: 10, step: 0.25, default: 3 }],
  },
  "high-contrast": {
    name: "High Contrast",
    description: "Maximize contrast for bold engravings on dark materials.",
    process: (imgData, p) => processImage(imgData, { ...DEFAULT_OPTIONS, contrast: p?.amount ?? 80, brightness: p?.brightness ?? -10, grayscale: true, ditherEnabled: false }),
    params: [
      { key: "amount", label: "Contrast", min: 30, max: 100, step: 1, default: 80 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: -10 },
    ],
  },
  "3d-emboss": {
    name: "3D Emboss",
    description: "Create an embossed 3D illusion from a flat image.",
    process: (imgData, p) => generate3DIllusion(processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }), p?.depth ?? 30, "emboss"),
    params: [
      { key: "depth", label: "Depth", min: 5, max: 80, step: 1, default: 30 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "3d-lithophane": {
    name: "3D Lithophane",
    description: "Generate lithophane-style depth map with directional lighting.",
    process: (imgData, p) => generate3DIllusion(processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }), p?.depth ?? 40, "lithophane"),
    params: [
      { key: "depth", label: "Depth", min: 5, max: 80, step: 1, default: 40 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "3d-relief": {
    name: "3D Relief",
    description: "Combine original photo with emboss for relief carving effect.",
    process: (imgData, p) => generate3DIllusion(processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 }), p?.depth ?? 30, "relief"),
    params: [
      { key: "depth", label: "Depth", min: 5, max: 80, step: 1, default: 30 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "rotate-90": {
    name: "Rotate 90°",
    description: "Rotate image 90° clockwise. Essential for fitting engravings to your laser bed orientation.",
    process: (imgData) => rotateImageData(imgData, 90),
    params: [],
  },
  "rotate-180": {
    name: "Rotate 180°",
    description: "Rotate image 180°. Useful when your material is loaded upside-down.",
    process: (imgData) => rotateImageData(imgData, 180),
    params: [],
  },
  "rotate-270": {
    name: "Rotate 270°",
    description: "Rotate image 270° clockwise (90° counter-clockwise).",
    process: (imgData) => rotateImageData(imgData, 270),
    params: [],
  },
  "pixelate": {
    name: "Pixelate / Chunky",
    description: "Pixelate image into large blocks. Perfect for coarse materials (cork, thick wood) or retro pixel art engravings.",
    process: (imgData, p) => {
      const pixelated = pixelateImageData(imgData, p?.blockSize ?? 8);
      return processImage(pixelated, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "floyd-steinberg", threshold: p?.threshold ?? 128, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 });
    },
    params: [
      { key: "blockSize", label: "Block Size (px)", min: 2, max: 32, step: 1, default: 8 },
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "vignette": {
    name: "Vignette / Fade Edges",
    description: "Darken edges to focus the engraving on the center. Creates beautiful fading borders on wood and leather.",
    process: (imgData, p) => {
      const v = vignetteImageData(imgData, p?.strength ?? 80, p?.feather ?? 60);
      return processImage(v, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0 });
    },
    params: [
      { key: "strength", label: "Vignette Strength", min: 10, max: 100, step: 1, default: 80 },
      { key: "feather", label: "Feather Radius %", min: 10, max: 90, step: 1, default: 60 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "sketch": {
    name: "Pencil Sketch",
    description: "Convert photo to pencil sketch effect. Ideal for portrait and nature engravings on wood and acrylic.",
    process: (imgData, p) => sketchEffect(imgData, p?.radius ?? 3, p?.blend ?? 80),
    params: [
      { key: "radius", label: "Blur Radius", min: 0.5, max: 10, step: 0.25, default: 3 },
      { key: "blend", label: "Sketch Intensity", min: 20, max: 100, step: 1, default: 80 },
    ],
  },
  "wood-burn-preview": {
    name: "Wood Burn Preview",
    description: "Simulate how your image will look engraved on wood with warm sepia toning. Check results before burning.",
    process: (imgData, p) => woodBurnPreview(imgData, p?.intensity ?? 80),
    params: [
      { key: "intensity", label: "Burn Intensity", min: 20, max: 100, step: 1, default: 80 },
    ],
  },
  "stencil": {
    name: "Stencil Cut Prep",
    description: "Prepare image for stencil cutting — aggressive threshold, island removal, clean binary output. Use with laser-cut stencil materials.",
    process: (imgData, p) => stencilEffect(imgData, p?.threshold ?? 140, p?.erode ?? 1, p?.dilate ?? 2),
    params: [
      { key: "threshold", label: "Cut Threshold", min: 50, max: 220, step: 1, default: 140 },
      { key: "erode", label: "Erode (remove thin)", min: 0, max: 5, step: 1, default: 1 },
      { key: "dilate", label: "Dilate (bridge gaps)", min: 0, max: 5, step: 1, default: 2 },
    ],
  },
  "power-map": {
    name: "Laser Power Map",
    description: "Convert to grayscale power-level map for variable-power engravers. Each pixel intensity = laser power %. No dithering — pure grayscale depth map.",
    process: (imgData, p) => laserPowerMap(imgData, p?.minPower ?? 10, p?.maxPower ?? 100, p?.gamma ?? 1.2),
    params: [
      { key: "minPower", label: "Min Power %", min: 0, max: 50, step: 1, default: 10 },
      { key: "maxPower", label: "Max Power %", min: 50, max: 100, step: 1, default: 100 },
      { key: "gamma", label: "Gamma Correction", min: 0.5, max: 3.0, step: 0.05, default: 1.2 },
    ],
  },
  "waveform-art": {
    name: "Waveform Art",
    description: "Convert image to modulated sine wave rows — dark areas create tall waves, bright areas are flat. Stunning for portrait engravings.",
    process: (imgData, p) => generateWaveformSVG(imgData, {
      rows: p?.rows ?? 60, amplitude: p?.amplitude ?? 8, frequency: p?.frequency ?? 1,
      minStroke: p?.minStroke ?? 0.3, maxStroke: p?.maxStroke ?? 2,
      lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "rows", label: "Row Count", min: 20, max: 150, step: 1, default: 60 },
      { key: "amplitude", label: "Wave Amplitude", min: 2, max: 20, step: 0.5, default: 8 },
      { key: "frequency", label: "Wave Frequency", min: 0.5, max: 5, step: 0.25, default: 1 },
      { key: "minStroke", label: "Min Stroke Width", min: 0.1, max: 1, step: 0.05, default: 0.3 },
      { key: "maxStroke", label: "Max Stroke Width", min: 0.5, max: 4, step: 0.1, default: 2 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "zigzag-art": {
    name: "Zigzag Art",
    description: "Image converted to rows of zigzag paths with variable amplitude. Sharp angular aesthetic, great for geometric engravings.",
    process: (imgData, p) => generateZigZagSVG(imgData, {
      rows: p?.rows ?? 60, zigWidth: p?.zigWidth ?? 6,
      minStroke: p?.minStroke ?? 0.3, maxStroke: p?.maxStroke ?? 2.5,
      lightness: p?.lightness ?? 0, contrast: p?.contrast ?? 0,
    }),
    outputType: "svg",
    params: [
      { key: "rows", label: "Row Count", min: 20, max: 120, step: 1, default: 60 },
      { key: "zigWidth", label: "Zig Width (px)", min: 2, max: 20, step: 0.5, default: 6 },
      { key: "minStroke", label: "Min Stroke Width", min: 0.1, max: 1, step: 0.05, default: 0.3 },
      { key: "maxStroke", label: "Max Stroke Width", min: 0.5, max: 4, step: 0.1, default: 2.5 },
      { key: "lightness", label: "Lightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
  "fill-hatch": {
    name: "Fill Hatch SVG",
    description: "Generate diagonal fill hatch lines only over dark areas — ideal for vector fill engrave passes in LightBurn or RDWorks.",
    process: (imgData, p) => generateFillHatchSVG(imgData, {
      spacing: p?.spacing ?? 3, angle: p?.angle ?? 45, threshold: p?.threshold ?? 128,
    }),
    outputType: "svg",
    params: [
      { key: "spacing", label: "Line Spacing (px)", min: 1, max: 12, step: 0.5, default: 3 },
      { key: "angle", label: "Angle (°)", min: 0, max: 180, step: 1, default: 45 },
      { key: "threshold", label: "Fill Threshold", min: 30, max: 220, step: 1, default: 128 },
    ],
  },
  "tile-repeat": {
    name: "Tile Repeat",
    description: "Repeat image into a tile grid. Perfect for creating repeating patterns for laser-cut wrapping, boxes, or background fill.",
    process: (imgData, p) => {
      const tiled = tileRepeatImageData(imgData, p?.tilesX ?? 2, p?.tilesY ?? 2);
      return processImage(tiled, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: true, dithering: "floyd-steinberg", threshold: p?.threshold ?? 128 });
    },
    params: [
      { key: "tilesX", label: "Columns", min: 1, max: 6, step: 1, default: 2 },
      { key: "tilesY", label: "Rows", min: 1, max: 6, step: 1, default: 2 },
      { key: "threshold", label: "Threshold", min: 0, max: 255, step: 1, default: 128 },
    ],
  },
  "portrait-optimizer": {
    name: "Portrait Optimizer",
    description: "Skin-tone aware preprocessing for portrait engravings on wood. Reduces pores and texture while preserving eyes, hair, and facial structure.",
    process: (imgData, p) => portraitOptimize(imgData, p?.skinProtect ?? 70, p?.clarity ?? 40),
    params: [
      { key: "skinProtect", label: "Skin Smoothing", min: 0, max: 100, step: 1, default: 70 },
      { key: "clarity", label: "Structure Clarity", min: 0, max: 100, step: 1, default: 40 },
    ],
  },
  "dark-bg-removal": {
    name: "Dark Background Removal",
    description: "Remove black/dark backgrounds from images — opposite of standard background removal. Useful for logo files with dark backgrounds.",
    process: (imgData, p) => removeDarkBackground(imgData, p?.tolerance ?? 40),
    params: [
      { key: "tolerance", label: "Tolerance", min: 5, max: 100, step: 5, default: 40 },
    ],
  },
  "stamp-prep": {
    name: "Rubber Stamp Prep",
    description: "One-click prep for rubber stamp making: auto invert, high contrast threshold, and edge cleanup optimized for rubber engraving.",
    process: (imgData, p) => processImage(imgData, {
      ...DEFAULT_OPTIONS,
      grayscale: true,
      invert: true,
      ditherEnabled: false,
      threshold: p?.threshold ?? 145,
      posterize: 2,
      contrast: 50,
      erode: p?.erode ?? 1,
      dilate: p?.dilate ?? 1,
      brightness: p?.brightness ?? 10,
    }),
    params: [
      { key: "threshold", label: "Cut Threshold", min: 80, max: 200, step: 1, default: 145 },
      { key: "erode", label: "Thin Strokes", min: 0, max: 4, step: 1, default: 1 },
      { key: "dilate", label: "Thicken Strokes", min: 0, max: 4, step: 1, default: 1 },
      { key: "brightness", label: "Brightness", min: -50, max: 50, step: 1, default: 10 },
    ],
  },
  "svg-lines-fill": {
    name: "SVG Horizontal Fill",
    description: "Generate clean horizontal fill lines as SVG — the standard fill mode for laser engravers. Set line pitch to match your laser's LPI (lines per inch).",
    process: (imgData, p) => imageToSVG(
      processImage(imgData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false, brightness: p?.brightness ?? 0, contrast: p?.contrast ?? 0, threshold: p?.threshold ?? 128 }),
      "lines"
    ),
    outputType: "svg",
    params: [
      { key: "threshold", label: "Fill Threshold", min: 30, max: 220, step: 1, default: 128 },
      { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1, default: 0 },
      { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1, default: 0 },
    ],
  },
};

const ToolPage = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = TOOLS[toolId || ""];
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [processedUrl, setProcessedUrl] = useState("");
  const [svgResult, setSvgResult] = useState("");
  const [processing, setProcessing] = useState(false);
  const processedCanvasRef = useRef<HTMLCanvasElement>(null);
  const [outputWidth, setOutputWidth] = useState(0);
  const [outputHeight, setOutputHeight] = useState(0);
  const [dpi, setDpi] = useState(300);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const [params, setParams] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    tool?.params?.forEach(p => { defaults[p.key] = p.default; });
    return defaults;
  });

  const handleImageLoaded = useCallback((img: HTMLImageElement) => {
    if (!canProcess()) return;
    recordUsage();
    setImage(img);
    setOriginalUrl(img.src);
    setProcessedUrl("");
    setSvgResult("");
    setOutputWidth(img.naturalWidth);
    setOutputHeight(img.naturalHeight);
    // Auto-analyze and apply smart defaults
    try {
      const analysis = analyzeImage(img);
      if (tool?.params) {
        const smartParams: Record<string, number> = {};
        tool.params.forEach(p => {
          if (p.key === "brightness") smartParams[p.key] = Math.max(p.min, Math.min(p.max, analysis.suggestedBrightness));
          else if (p.key === "contrast") smartParams[p.key] = Math.max(p.min, Math.min(p.max, analysis.suggestedContrast));
          else if (p.key === "threshold") smartParams[p.key] = Math.max(p.min, Math.min(p.max, analysis.suggestedThreshold));
          else if (p.key === "strength") smartParams[p.key] = Math.max(p.min, Math.min(p.max, analysis.suggestedDitherStrength));
          else smartParams[p.key] = p.default;
        });
        setParams(smartParams);
      }
    } catch {}
  }, [tool]);

  const handleSizeChange = useCallback((w: number, h: number) => {
    setOutputWidth(w);
    setOutputHeight(h);
  }, []);

  const getToolResultForExport = useCallback(() => {
    if (!image || !tool) return null;
    const baseImageData = outputWidth > 0 && outputHeight > 0
      ? getImageDataAtSize(image, outputWidth, outputHeight)
      : getImageData(image);
    return tool.process(baseImageData, params);
  }, [image, outputWidth, outputHeight, params, tool]);

  const handleDownloadPNG = useCallback(() => {
    const result = getToolResultForExport();
    if (!result || typeof result === "string") return;
    downloadImageWithDPI(result, dpi, `laserhuis-${toolId}.png`);
    showUpgradeNudge();
  }, [dpi, getToolResultForExport, toolId]);

  const handleDownloadSVG = useCallback(() => {
    if (!image) return;
    const result = getToolResultForExport();
    if (!result || typeof result !== "string") return;
    downloadSVGWithPhysicalSize(
      result,
      `laserhuis-${toolId}.svg`,
      outputWidth || image.naturalWidth,
      outputHeight || image.naturalHeight,
      dpi,
    );
    showUpgradeNudge();
  }, [dpi, getToolResultForExport, image, outputHeight, outputWidth, toolId]);

  // Debounced processing
  useEffect(() => {
    if (!image || !tool) return;
    setProcessing(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      requestAnimationFrame(() => {
        try {
          // Resize to target dimensions first
          let imgData = getImageData(image, 1400);
          if (outputWidth > 0 && outputHeight > 0 && (outputWidth !== imgData.width || outputHeight !== imgData.height)) {
            imgData = resizeImageData(imgData, Math.min(outputWidth, 1400), Math.min(outputHeight, 1400));
          }
          const result = tool.process(imgData, params);
          if (typeof result === "string") {
            setSvgResult(result);
            setProcessedUrl("");
          } else {
            if (processedCanvasRef.current) {
              const canvas = processedCanvasRef.current;
              canvas.width = result.width;
              canvas.height = result.height;
              const ctx = canvas.getContext("2d")!;
              ctx.imageSmoothingEnabled = false;
              ctx.putImageData(result, 0, 0);
            }
            setProcessedUrl(imageDataToDataURL(result));
            setSvgResult("");
          }
        } catch (e) {
          console.error("Processing error:", e);
        }
        setProcessing(false);
      });
    }, tool.outputType === "svg" ? 200 : 80);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [image, tool, params, outputWidth, outputHeight]);

  if (!tool) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Tool not found</h1>
          <Link to="/toolset" className="text-primary hover:opacity-80">← Back to Toolset</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="py-6">
        <div className="container max-w-5xl">
          <UsageBanner />
          <Link to="/toolset" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-3 mb-3 transition-colors">
            <ArrowLeft className="h-3 w-3" /> Toolset
          </Link>
          <h1 className="text-2xl font-bold text-foreground mb-1">{tool.name}</h1>
          <p className="text-sm text-muted-foreground mb-6">{tool.description}</p>

          {!image ? (
            <ImageUpload onImageLoaded={handleImageLoaded} className="max-w-lg" />
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-[1fr_280px] gap-4">
                {/* Preview column - main focus */}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <p className="text-[10px] font-medium text-primary uppercase tracking-wider">Result</p>
                      {processing && <Loader2 className="h-3 w-3 text-primary animate-spin" />}
                    </div>
                    <div className="rounded-lg border border-primary/30 overflow-hidden bg-card">
                      {svgResult ? (
                        <div dangerouslySetInnerHTML={{ __html: svgResult }} className="w-full bg-white [&>svg]:w-full [&>svg]:h-auto" />
                      ) : processedUrl ? (
                        <img src={processedUrl} alt="Processed" className="w-full h-auto" style={{ imageRendering: "pixelated" }} />
                      ) : (
                        <div className="aspect-video flex items-center justify-center text-muted-foreground text-sm">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" /> Analyzing & processing...
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">Original</p>
                    <div className="rounded-lg border border-border overflow-hidden bg-card max-w-[280px]">
                      <img src={originalUrl} alt="Original" className="w-full h-auto" />
                    </div>
                  </div>
                </div>

                {/* Settings column - sidebar */}
                <div className="space-y-3">
                  {tool.params && tool.params.length > 0 && (
                    <div className="rounded-xl border border-border bg-card p-3">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Settings</p>
                        <div className="flex gap-1">
                          <button onClick={() => {
                            const defaults: Record<string, number> = {};
                            tool.params?.forEach(p => { defaults[p.key] = p.default; });
                            setParams(defaults);
                          }} className="text-[9px] text-muted-foreground hover:text-foreground border border-border rounded px-1.5 py-0.5 transition-colors" title="Reset to defaults">
                            Defaults
                          </button>
                          <button onClick={() => {
                            const zeros: Record<string, number> = {};
                            tool.params?.forEach(p => { zeros[p.key] = p.min <= 0 && p.max >= 0 ? 0 : p.min; });
                            setParams(zeros);
                          }} className="text-[9px] text-muted-foreground hover:text-foreground border border-border rounded px-1.5 py-0.5 transition-colors" title="Reset to zero">
                            Zero
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {tool.params.map(p => (
                          <SliderControl key={p.key} label={p.label} value={params[p.key] ?? p.default}
                            min={p.min} max={p.max} step={p.step}
                            onChange={v => setParams(prev => ({ ...prev, [p.key]: v }))}
                            tooltip={SLIDER_TOOLTIPS[p.key]}
                            defaultValue={p.default} />
                        ))}
                      </div>
                    </div>
                  )}
                  <ImageSizeControls
                    originalWidth={image.naturalWidth}
                    originalHeight={image.naturalHeight}
                    onSizeChange={handleSizeChange}
                    onDpiChange={setDpi}
                    dpi={dpi}
                  />
                </div>
              </div>

              <div className="flex gap-3 flex-wrap">
                {processedUrl && (
                  <button onClick={handleDownloadPNG}
                    className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                    <Download className="h-4 w-4" /> Download PNG
                  </button>
                )}
                {svgResult && (
                  <button onClick={handleDownloadSVG}
                    className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                    <Download className="h-4 w-4" /> Download SVG
                  </button>
                )}
                <button onClick={() => { setImage(null); setProcessedUrl(""); setSvgResult(""); }}
                  className="rounded-lg bg-secondary px-5 py-2.5 text-sm text-secondary-foreground hover:bg-muted transition-colors">
                  Try Another Image
                </button>
              </div>
            </div>
          )}
          <ToolAbout toolId={toolId || ""} />
        </div>
      </section>
    </Layout>
  );
};

// Remount per tool so settings and the uploaded image never leak from one tool to the next.
const ToolPageRoute = () => {
  const { toolId } = useParams<{ toolId: string }>();
  return <ToolPage key={toolId} />;
};

export default ToolPageRoute;
