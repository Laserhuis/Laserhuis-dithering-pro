import Layout from "@/components/Layout";
import ImageUpload from "@/components/ImageUpload";
import UsageBanner from "@/components/UsageBanner";
import ImageSizeControls from "@/components/ImageSizeControls";
import ImageCropTool from "@/components/ImageCropTool";
import TextOverlayTool, { bakeTextLayers, DraggableTextLayer, type TextLayer } from "@/components/TextOverlayTool";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import { useState, useCallback, useEffect, useRef } from "react";
import { Download, Loader as Loader2, RotateCcw, Crop, Type, Sparkles } from "lucide-react";
import { canProcess, recordUsage } from "@/lib/usageLimit";
import { readDeepLink } from "@/lib/deepLink";
import { showUpgradeNudge } from "@/lib/upgradeNudge";
import { analyzeImage, type ImageAnalysis } from "@/lib/imageAnalysis";
import { SLIDER_TOOLTIPS } from "@/lib/sliderTooltips";
import {
  MATERIAL_PRESETS,
  optionsFromPreset,
  getImageData,
  getImageDataAtSize,
  processImage,
  imageDataToDataURL,
  downloadCanvasWithDPI,
  downloadImageWithDPI,
  resizeImageData,
  type ProcessingOptions,
} from "@/lib/imageProcessing";

const EasyModePage = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [processedUrl, setProcessedUrl] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<string>(() => readDeepLink().material ?? "plywood");
  const [options, setOptions] = useState<ProcessingOptions>(() => optionsFromPreset(MATERIAL_PRESETS.find((p) => p.id === readDeepLink().material) ?? MATERIAL_PRESETS[0]));
  const [showCrop, setShowCrop] = useState(false);
  const [showText, setShowText] = useState(false);
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [outputWidth, setOutputWidth] = useState(0);
  const [outputHeight, setOutputHeight] = useState(0);
  const [dpi, setDpi] = useState(300);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const previewRef = useRef<HTMLDivElement>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);

  const handleImageLoaded = useCallback((img: HTMLImageElement) => {
    if (!canProcess()) return;
    recordUsage();
    setImage(img);
    setOriginalUrl(img.src);
    setProcessedUrl("");
    setOutputWidth(img.naturalWidth);
    setOutputHeight(img.naturalHeight);
    // Auto-analyze and apply smart settings
    try {
      const a = analyzeImage(img);
      setAnalysis(a);
      const preset = MATERIAL_PRESETS.find((p) => p.id === selectedMaterial)!;
      const base = optionsFromPreset(preset);
      setOptions({
        ...base,
        brightness: base.brightness + a.suggestedBrightness,
        contrast: base.contrast + Math.round(a.suggestedContrast * 0.5),
        gamma: +(base.gamma * a.suggestedGamma).toFixed(2),
        threshold: a.suggestedThreshold,
        sharpness: a.suggestedSharpness,
        ditherStrength: a.suggestedDitherStrength,
        noiseReduction: a.suggestedNoiseReduction,
        midtoneBalance: a.suggestedMidtoneBalance,
        highlightProtection: a.suggestedHighlightProtection,
        shadowDetail: a.suggestedShadowDetail,
      });
    } catch {}
  }, [selectedMaterial]);

  useEffect(() => {
    if (!image) return;
    setProcessing(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      requestAnimationFrame(() => {
        let imgData = getImageData(image, 1400);
        if (outputWidth > 0 && outputHeight > 0 && (outputWidth !== imgData.width || outputHeight !== imgData.height)) {
          imgData = resizeImageData(imgData, Math.min(outputWidth, 1400), Math.min(outputHeight, 1400));
        }
        const processed = processImage(imgData, options);
        setProcessedUrl(imageDataToDataURL(processed));
        setProcessing(false);
      });
    }, 80);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [image, options, outputWidth, outputHeight]);

  const handleMaterialChange = (presetId: string) => {
    setSelectedMaterial(presetId);
    const preset = MATERIAL_PRESETS.find((p) => p.id === presetId)!;
    setOptions(optionsFromPreset(preset));
  };

  const handleSlider = (key: keyof ProcessingOptions, value: number) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    const preset = MATERIAL_PRESETS.find((p) => p.id === selectedMaterial)!;
    setOptions(optionsFromPreset(preset));
  };

  const handleCrop = (croppedImg: HTMLImageElement) => {
    setImage(croppedImg);
    setOriginalUrl(croppedImg.src);
    setOutputWidth(croppedImg.naturalWidth);
    setOutputHeight(croppedImg.naturalHeight);
    setShowCrop(false);
  };

  const getProcessedOutputForExport = useCallback(() => {
    if (!image) return null;
    const source = outputWidth > 0 && outputHeight > 0
      ? getImageDataAtSize(image, outputWidth, outputHeight)
      : getImageData(image);
    return processImage(source, options);
  }, [image, options, outputWidth, outputHeight]);

  const handleDownload = () => {
    const processed = getProcessedOutputForExport();
    if (!processed) return;
    if (textLayers.length > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = processed.width;
      canvas.height = processed.height;
      const ctx = canvas.getContext("2d")!;
      ctx.putImageData(processed, 0, 0);
      const baked = bakeTextLayers(canvas, textLayers);
      downloadCanvasWithDPI(baked, dpi, `laserhuis-${selectedMaterial}.png`);
    } else {
      downloadImageWithDPI(processed, dpi, `laserhuis-${selectedMaterial}.png`);
    }
    showUpgradeNudge();
  };

  const sliders = [
    { key: "brightness" as const, label: "Brightness", min: -100, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.brightness },
    { key: "contrast" as const, label: "Contrast", min: -100, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.contrast },
    { key: "sharpness" as const, label: "Sharpness", min: 0, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.sharpness },
    { key: "gamma" as const, label: "Gamma", min: 0.1, max: 3.0, step: 0.02, tooltip: SLIDER_TOOLTIPS.gamma },
    { key: "threshold" as const, label: "Threshold", min: 0, max: 255, step: 1, tooltip: SLIDER_TOOLTIPS.threshold },
    { key: "ditherStrength" as const, label: "Dither Strength", min: 5, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.ditherStrength },
    { key: "noiseReduction" as const, label: "Noise Reduction", min: 0, max: 100, step: 5, tooltip: SLIDER_TOOLTIPS.noiseReduction },
    { key: "midtoneBalance" as const, label: "Midtone Balance", min: -50, max: 50, step: 1, tooltip: SLIDER_TOOLTIPS.midtoneBalance },
    { key: "highlightProtection" as const, label: "Highlight Protect", min: 0, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.highlightProtection },
    { key: "shadowDetail" as const, label: "Shadow Detail", min: 0, max: 100, step: 1, tooltip: SLIDER_TOOLTIPS.shadowDetail },
  ];

  return (
    <Layout>
      <section className="py-6">
        <div className="container max-w-6xl">
          <UsageBanner />
          <div className="text-center mt-4 mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-1">Guided Mode</h1>
            <p className="text-sm text-muted-foreground">Adjust sliders for the perfect result. Live preview updates as you change settings.</p>
          </div>

          {!image ? (
            <ImageUpload onImageLoaded={handleImageLoaded} className="max-w-lg mx-auto" />
          ) : showCrop ? (
            <ImageCropTool imageSrc={originalUrl} onCrop={handleCrop} onCancel={() => setShowCrop(false)} />
          ) : (
            <div className="grid lg:grid-cols-[280px_1fr] gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Material</label>
                  <select value={selectedMaterial} onChange={(e) => handleMaterialChange(e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    {MATERIAL_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} — {p.category}</option>
                    ))}
                  </select>
                </div>

                {analysis && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Sparkles className="h-3 w-3" /> Smart Analysis Applied
                    </div>
                     <p className="text-[10px] text-muted-foreground">
                       Mean: {analysis.meanBrightness}/255 • {analysis.isLowContrast ? "Low contrast" : analysis.isHighContrast ? "High contrast" : "Normal"} • {analysis.isHighKey ? "High-key" : analysis.isLowKey ? "Low-key" : "Balanced"}
                       {analysis.isPortrait && " • Portrait detected"}
                       {analysis.edgeDensity < 20 && " • Smooth image"}
                     </p>
                  </div>
                )}

                {sliders.map((s) => (
                  <div key={s.key}>
                    <div className="flex justify-between items-center mb-0.5">
                      <div className="flex items-center gap-1">
                        <label className="text-xs font-medium text-foreground">{s.label}</label>
                        {s.tooltip && (
                          <span className="group relative">
                            <span className="text-muted-foreground hover:text-primary cursor-help text-[10px]">ⓘ</span>
                            <span className="absolute z-50 bottom-full left-0 mb-1 w-48 rounded-md border border-border bg-popover px-2 py-1.5 text-[10px] text-popover-foreground shadow-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity">
                              {s.tooltip}
                            </span>
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {typeof options[s.key] === "number" ? (options[s.key] as number).toFixed(s.step < 1 ? 2 : 0) : ""}
                      </span>
                    </div>
                    <input type="range" min={s.min} max={s.max} step={s.step} value={options[s.key] as number}
                      onChange={(e) => handleSlider(s.key, parseFloat(e.target.value))} className="w-full accent-primary h-1.5" />
                  </div>
                ))}

                <div className="space-y-2">
                  {[
                    { key: "grayscale" as const, label: "Grayscale" },
                    { key: "ditherEnabled" as const, label: "Dithering" },
                    { key: "invert" as const, label: "Invert" },
                  ].map(toggle => (
                    <label key={toggle.key} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input type="checkbox" checked={options[toggle.key] as boolean}
                        onChange={(e) => setOptions({ ...options, [toggle.key]: e.target.checked })} className="accent-primary" />
                      <span className="text-foreground">{toggle.label}</span>
                    </label>
                  ))}
                </div>

                <ImageSizeControls
                  originalWidth={image.naturalWidth}
                  originalHeight={image.naturalHeight}
                  onSizeChange={(w, h) => { setOutputWidth(w); setOutputHeight(h); }}
                  onDpiChange={setDpi}
                  dpi={dpi}
                />

                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => setShowCrop(true)} className="flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground hover:bg-muted transition-colors">
                    <Crop className="h-3 w-3" /> Crop
                  </button>
                  <button onClick={() => setShowText(!showText)} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${showText ? "bg-primary/20 text-primary" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}>
                    <Type className="h-3 w-3" /> Text
                  </button>
                  <button onClick={handleReset} className="flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground hover:bg-muted transition-colors">
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                  <button onClick={() => { setImage(null); setTextLayers([]); }}
                    className="rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground hover:bg-muted transition-colors">
                    New Image
                  </button>
                </div>

                {showText && (
                  <TextOverlayTool layers={textLayers} onChange={setTextLayers} containerRef={previewRef} />
                )}

                {processedUrl && (
                  <button onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                    <Download className="h-4 w-4" /> Download PNG
                  </button>
                )}
              </div>

              <div ref={previewRef} className="relative">
                {processing && (
                  <div className="flex items-center gap-2 mb-2">
                    <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                    <span className="text-xs text-muted-foreground">Processing...</span>
                  </div>
                )}
                {processedUrl ? (
                  <div className="relative">
                    <BeforeAfterSlider beforeSrc={originalUrl} afterSrc={processedUrl} beforeLabel="Original" afterLabel="Processed" />
                    {/* Text overlay preview */}
                    {textLayers.map(l => (
                      <DraggableTextLayer
                        key={l.id}
                        layer={l}
                        containerRef={previewRef}
                        onUpdate={(id, updates) => setTextLayers(layers => layers.map(la => la.id === id ? { ...la, ...updates } : la))}
                        onSelect={() => {}}
                        isSelected={false}
                        imageWidth={outputWidth || image?.naturalWidth || 800}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <img src={originalUrl} alt="Original" className="w-full h-auto" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default EasyModePage;
