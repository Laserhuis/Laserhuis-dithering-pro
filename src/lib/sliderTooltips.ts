// Centralized tooltip descriptions for all slider controls
export const SLIDER_TOOLTIPS: Record<string, string> = {
  // Basic adjustments
  brightness: "Adjusts overall lightness. Higher = lighter image. Lower = darker. Use to compensate for material absorption.",
  contrast: "Increases difference between light and dark areas. Higher = more punch, lower = flatter. Good for making details pop on wood.",
  gamma: "Non-linear brightness curve. Values < 1.0 brighten shadows, > 1.0 darken them. Fine-tune midtone detail visibility.",
  sharpness: "Enhances edge detail. Higher values make lines crisper. Recommended 30-60 for laser. Too high creates artifacts.",
  threshold: "Black/white cutoff point (0-255). Pixels above = white, below = black. Lower = more black (darker engrave).",
  blur: "Softens image detail. Useful before dithering to reduce noise. Higher = smoother gradients but less detail.",
  posterize: "Reduces to N gray levels. 2 = pure B&W, 4-6 = stylized look. Creates bold graphic effects for engraving.",

  // Dithering
  ditherStrength: "Controls error diffusion intensity. Lower = softer transitions. 40-70% recommended for portraits to avoid harshness.",
  dotSize: "Size of halftone dots or dither cells. Larger = coarser pattern. Match to your laser's minimum spot size.",
  lineSpacing: "Distance between halftone lines. Larger spacing = coarser pattern. 3-6px works well for most lasers.",
  angle: "Rotation angle for halftone patterns. 45° is standard. Different angles create different visual textures.",
  dotGain: "Compensates for physical laser dot size (kerf). Higher values 'thin' black areas to maintain detail on bleeding materials.",
  greenNoiseSize: "Controls the clustering size for Green Noise. Higher = coarser, more robust clusters for difficult materials.",
  adaptiveDithering: "Modulates dither weights based on local brightness. Reduces 'worm' artifacts in extreme highlights and shadows.",

  // Unsharp Mask
  unsharpRadius: "USM blur radius in pixels. Higher = affects larger features. 1-3 for fine detail, 3-8 for overall sharpening.",
  unsharpAmount: "USM sharpening intensity as percentage. 100-200% is typical. Higher adds more contrast at edges.",

  // Noise
  noiseReduction: "Smooths out image noise before processing. Higher = smoother but may lose fine detail. 30-50 is a good balance.",

  // Tone curves
  curveShadows: "Lift or crush shadow detail. Positive = brighter shadows (more detail). Negative = deeper blacks.",
  curveMidtones: "Adjust midtone brightness. Similar to gamma but more targeted. Positive = brighter midtones.",
  curveHighlights: "Control bright area detail. Negative = recover blown highlights. Positive = brighter whites.",

  // Dynamic range
  midtoneBalance: "Shifts midpoint of tonal range. Positive = more highlight detail, negative = more shadow detail.",
  highlightProtection: "Prevents bright areas from becoming pure white. Higher = more detail preserved in highlights.",
  shadowDetail: "Lifts shadow areas to reveal hidden detail. Higher = more visible shadow content for engraving.",

  // Morphology
  erode: "Thins dark lines and features by N pixels. Useful for cleaning up noisy edges after dithering.",
  dilate: "Thickens dark lines by N pixels. Good for making thin engrave lines more visible on the material.",

  // Line art
  lineArtThickness: "Controls extracted line width. Higher = thicker outlines. 1.5-2.5 works well for most images.",

  // 3D
  "3dDepth": "Controls the intensity of the 3D depth effect. Higher = more dramatic emboss/relief appearance.",

  // Tool-specific
  scale: "Upscale multiplier. 2× doubles dimensions. Higher = larger output but may soften details.",
  tolerance: "Background removal sensitivity. Higher = removes more similar-colored pixels. Start at 40, increase if needed.",
  rings: "Number of concentric rings/turns. More rings = finer detail but longer processing time.",
  minWidth: "Minimum stroke width for lightest areas. Keep above 0.1mm for laser visibility.",
  maxWidth: "Maximum stroke width for darkest areas. Controls the dynamic range of the line art effect.",
  spacing: "Distance between lines or dots. Smaller = finer detail. Match to your laser's capabilities.",
  minSize: "Minimum dot diameter for brightest areas. Very small dots may not engrave visibly.",
  maxSize: "Maximum dot diameter for darkest areas. Larger dots create stronger contrast.",
  lightness: "Overall lightness shift for the art pattern. Positive = lighter output, negative = darker.",
  levels: "Number of discrete gray levels. Fewer levels = more graphic/poster-like effect.",
  amount: "Effect intensity or strength percentage. Higher values produce a stronger effect.",
  radius: "Effect radius in pixels. Larger radius affects bigger features around each pixel.",
  depth: "3D depth intensity. Higher values create more dramatic depth illusion for lithophane/emboss effects.",
};
