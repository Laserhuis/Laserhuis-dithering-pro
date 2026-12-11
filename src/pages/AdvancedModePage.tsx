import Layout from "@/components/Layout";
import ImageUpload from "@/components/ImageUpload";
import UsageBanner from "@/components/UsageBanner";
import ImageSizeControls from "@/components/ImageSizeControls";
import ImageCropTool from "@/components/ImageCropTool";
import TextOverlayTool, { bakeTextLayers, DraggableTextLayer, type TextLayer } from "@/components/TextOverlayTool";
import Histogram from "@/components/advanced/Histogram";
import VisionAnalysis from "@/components/advanced/VisionAnalysis";
import { SliderControl, CheckboxControl, SectionHeader } from "@/components/advanced/Controls";
import { DITHERING_OPTIONS, DITHER_CATEGORIES } from "@/components/advanced/DitheringOptions";
import { useState, useCallback, useEffect, useRef } from "react";
import { Download, Loader2, RotateCcw, Undo2, Redo2, Save, FolderOpen, ZoomIn, ZoomOut, FileCode, Box, Crop, Type } from "lucide-react";
import { canProcess, recordUsage } from "@/lib/usageLimit";
import { readDeepLink } from "@/lib/deepLink";
import { showUpgradeNudge } from "@/lib/upgradeNudge";
import { analyzeImage, type ImageAnalysis } from "@/lib/imageAnalysis";
import { SLIDER_TOOLTIPS } from "@/lib/sliderTooltips";
import {
  MATERIAL_PRESETS,
  optionsFromPreset,
  getImageData,
  processImage,
  getImageDataAtSize,
  imageDataToDataURL,
  downloadImage,
  downloadCanvasWithDPI,
  downloadImageWithDPI,
  downloadSVGWithPhysicalSize,
  imageToSVG,
  generate3DIllusion,
  resizeImageData,
  previewOnMaterial,
  type ProcessingOptions,
  DEFAULT_OPTIONS,
} from "@/lib/imageProcessing";

type TabId = "adjust" | "curves" | "dither" | "effects" | "tools" | "export";

const TABS: { id: TabId; label: string }[] = [
  { id: "adjust", label: "Adjust" },
  { id: "curves", label: "Curves" },
  { id: "dither", label: "Dither" },
  { id: "effects", label: "Effects" },
  { id: "tools", label: "Tools" },
  { id: "export", label: "Export" },
];

const AdvancedModePage = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [processing, setProcessing] = useState(false);
  const [options, setOptions] = useState<ProcessingOptions>({ ...DEFAULT_OPTIONS });
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [history, setHistory] = useState<ProcessingOptions[]>([{ ...DEFAULT_OPTIONS }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>("adjust");
  const [previewMode, setPreviewMode] = useState<"dither" | "simulation">("dither");
  const [zoom, setZoom] = useState(100);
  const [processedImageData, setProcessedImageData] = useState<ImageData | null>(null);
  const [simulationMaterial, setSimulationMaterial] = useState("plywood");
  const [savedWorkflows, setSavedWorkflows] = useState<{ name: string; options: ProcessingOptions }[]>(() => {
    try { return JSON.parse(localStorage.getItem("laserhuis-workflows") || "[]"); } catch { return []; }
  });
  const [workflowName, setWorkflowName] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [svgMode, setSvgMode] = useState<"trace" | "stipple" | "lines">("trace");
  const [illusion3DStyle, setIllusion3DStyle] = useState<"emboss" | "lithophane" | "relief">("lithophane");
  const [illusion3DDepth, setIllusion3DDepth] = useState(30);
  const [showCrop, setShowCrop] = useState(false);
  const [showText, setShowText] = useState(false);
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [outputWidth, setOutputWidth] = useState(0);
  const [outputHeight, setOutputHeight] = useState(0);
  const [dpi, setDpi] = useState(300);
  
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const processedCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const processedContainerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const handleImageLoaded = useCallback(async (img: HTMLImageElement) => {
    if (!canProcess()) return;
    await recordUsage();
    setImage(img);
    setOriginalUrl(img.src);
    setProcessedImageData(null);
    setOutputWidth(img.naturalWidth);
    setOutputHeight(img.naturalHeight);
    // Auto-analyze and apply smart settings
    try {
      const a = analyzeImage(img);
      setAnalysis(a);
      const smartOpts: ProcessingOptions = {
        ...options,
        brightness: a.suggestedBrightness,
        contrast: a.suggestedContrast,
        gamma: a.suggestedGamma,
        threshold: a.suggestedThreshold,
        sharpness: a.suggestedSharpness,
        ditherStrength: a.suggestedDitherStrength,
        noiseReduction: a.suggestedNoiseReduction,
        midtoneBalance: a.suggestedMidtoneBalance,
        highlightProtection: a.suggestedHighlightProtection,
        shadowDetail: a.suggestedShadowDetail,
        dotGain: a.suggestedDotGain,
        adaptiveDithering: a.suggestedAdaptiveDithering,
        greenNoiseSize: a.suggestedGreenNoiseSize,
      };
      // Deep link (?material=…&algo=…) from laserhuis.com content pages
      const link = readDeepLink();
      const linkedPreset = MATERIAL_PRESETS.find((p) => p.id === link.material);
      const finalOpts: ProcessingOptions = {
        ...(linkedPreset ? optionsFromPreset(linkedPreset) : smartOpts),
        ...(link.algo ? { dithering: link.algo, ditherEnabled: true } : {}),
      };
      if (linkedPreset) { setSimulationMaterial(linkedPreset.id); }
      setOptions(finalOpts);
      pushHistory(finalOpts);
    } catch {}
  }, []);

  const handleCrop = (croppedImg: HTMLImageElement) => {
    setImage(croppedImg);
    setOriginalUrl(croppedImg.src);
    setOutputWidth(croppedImg.naturalWidth);
    setOutputHeight(croppedImg.naturalHeight);
    setShowCrop(false);
  };

  // Render original to canvas
  useEffect(() => {
    if (!image || !originalCanvasRef.current) return;
    const canvas = originalCanvasRef.current;
    const imgData = getImageData(image, 1600);
    canvas.width = imgData.width;
    canvas.height = imgData.height;
    const ctx = canvas.getContext("2d")!;
    ctx.putImageData(imgData, 0, 0);
  }, [image]);

  // Process with debounce for fast slider response
  useEffect(() => {
    if (!image) return;
    setProcessing(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      requestAnimationFrame(() => {
        try {
          let imgData = getImageData(image, 1600);
          if (outputWidth > 0 && outputHeight > 0 && (outputWidth !== imgData.width || outputHeight !== imgData.height)) {
            imgData = resizeImageData(imgData, Math.min(outputWidth, 1600), Math.min(outputHeight, 1600));
          }
          const processed = processImage(imgData, options);
          setProcessedImageData(processed);
          if (processedCanvasRef.current) {
            const canvas = processedCanvasRef.current;
            canvas.width = processed.width;
            canvas.height = processed.height;
            const ctx = canvas.getContext("2d")!;
            ctx.imageSmoothingEnabled = false;
            const preview = previewMode === "simulation" ? previewOnMaterial(processed, simulationMaterial) : processed;
            ctx.putImageData(preview, 0, 0);
          }
        } catch (e) {
          console.error("Processing error:", e);
        }
        setProcessing(false);
      });
    }, 80);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [image, options, outputWidth, outputHeight, previewMode, simulationMaterial]);

  const pushHistory = (newOptions: ProcessingOptions) => {
    const newHistory = history.slice(0, historyIdx + 1);
    newHistory.push({ ...newOptions });
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIdx(newHistory.length - 1);
  };

  const updateOption = <K extends keyof ProcessingOptions>(key: K, value: ProcessingOptions[K]) => {
    const newOpts = { ...options, [key]: value };
    setOptions(newOpts);
    pushHistory(newOpts);
  };

  const undo = () => { if (historyIdx > 0) { const i = historyIdx - 1; setHistoryIdx(i); setOptions({ ...history[i] }); } };
  const redo = () => { if (historyIdx < history.length - 1) { const i = historyIdx + 1; setHistoryIdx(i); setOptions({ ...history[i] }); } };

  const saveWorkflow = () => {
    if (!workflowName.trim()) return;
    const updated = [...savedWorkflows, { name: workflowName.trim(), options: { ...options } }];
    setSavedWorkflows(updated);
    localStorage.setItem("laserhuis-workflows", JSON.stringify(updated));
    setWorkflowName("");
    setShowSaveDialog(false);
  };

  const loadWorkflow = (wf: { name: string; options: ProcessingOptions }) => {
    setOptions({ ...wf.options });
    pushHistory({ ...wf.options });
    setShowLoadDialog(false);
  };

  const deleteWorkflow = (idx: number) => {
    const updated = savedWorkflows.filter((_, i) => i !== idx);
    setSavedWorkflows(updated);
    localStorage.setItem("laserhuis-workflows", JSON.stringify(updated));
  };

  const applyRecommendedMaterial = (materialId: string) => {
    const preset = MATERIAL_PRESETS.find((p) => p.id === materialId);
    if (!preset) return;
    setSimulationMaterial(materialId);
    setPreviewMode("simulation");
    const o = optionsFromPreset(preset);
    setOptions(o);
    pushHistory(o);
  };

  const handleAutoLevels = () => {
    if (!image) return;
    const newOpts = { ...options, brightness: 5, contrast: 25 };
    setOptions(newOpts);
    pushHistory(newOpts);
  };

  const getBaseImageDataForExport = useCallback(() => {
    if (!image) return null;
    return outputWidth > 0 && outputHeight > 0
      ? getImageDataAtSize(image, outputWidth, outputHeight)
      : getImageData(image);
  }, [image, outputWidth, outputHeight]);

  const handleExportSVG = () => {
    const baseImageData = getBaseImageDataForExport();
    if (!baseImageData) return;
    const processed = processImage(baseImageData, options);
    const svg = imageToSVG(processed, svgMode);
    downloadSVGWithPhysicalSize(svg, `laserhuis-vector-${svgMode}.svg`, processed.width, processed.height, dpi);
  };

  const handleExport3D = () => {
    const baseImageData = getBaseImageDataForExport();
    if (!baseImageData) return;
    const gray = processImage(baseImageData, { ...DEFAULT_OPTIONS, grayscale: true, ditherEnabled: false });
    const result = generate3DIllusion(gray, illusion3DDepth, illusion3DStyle);
    downloadImageWithDPI(result, dpi, `laserhuis-3d-${illusion3DStyle}.png`);
  };

  const handleDownloadPNG = () => {
    const baseImageData = getBaseImageDataForExport();
    if (!baseImageData) return;
    const processed = processImage(baseImageData, options);
    if (textLayers.length > 0 && processedCanvasRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = processed.width;
      canvas.height = processed.height;
      const ctx = canvas.getContext("2d")!;
      ctx.putImageData(processed, 0, 0);
      const baked = bakeTextLayers(canvas, textLayers);
      downloadCanvasWithDPI(baked, dpi, "laserhuis-advanced.png");
    } else {
      downloadImageWithDPI(processed, dpi, "laserhuis-advanced.png");
    }
    showUpgradeNudge();
  };

  const handleDownloadBMP = () => {
    const baseImageData = getBaseImageDataForExport();
    if (!baseImageData) return;
    const processed = processImage(baseImageData, options);
    const url = imageDataToDataURL(processed, "image/bmp");
    downloadImage(url, "laserhuis-advanced.bmp");
  };

  const materialCategories = [...new Set(MATERIAL_PRESETS.map(p => p.category))];

  return (
    <Layout>
      <section className="py-4">
        <div className="container max-w-[1440px]">
          <UsageBanner />
          
          {!image ? (
            <div className="max-w-lg mx-auto mt-8">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-foreground mb-1">Advanced Editor</h1>
                <p className="text-sm text-muted-foreground">Full creative control with 20+ dithering algorithms, curves, SVG export, and 3D effects.</p>
              </div>
              <ImageUpload onImageLoaded={handleImageLoaded} />
            </div>
          ) : showCrop ? (
            <div className="max-w-2xl mx-auto mt-4">
              <ImageCropTool imageSrc={originalUrl} onCrop={handleCrop} onCancel={() => setShowCrop(false)} />
            </div>
          ) : (
            <div className="grid lg:grid-cols-[300px_1fr] gap-3 mt-3">
              {/* ===== LEFT PANEL ===== */}
              <div className="space-y-2 max-h-[calc(100vh-120px)] overflow-y-auto pr-1">
                {/* Toolbar */}
                <div className="flex items-center gap-1 rounded-lg bg-card border border-border p-1 sticky top-0 z-10">
                  <button onClick={undo} disabled={historyIdx <= 0} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 transition-colors" title="Undo"><Undo2 className="h-3.5 w-3.5" /></button>
                  <button onClick={redo} disabled={historyIdx >= history.length - 1} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 transition-colors" title="Redo"><Redo2 className="h-3.5 w-3.5" /></button>
                  <div className="w-px h-4 bg-border mx-0.5" />
                  <button onClick={() => setShowCrop(true)} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Crop"><Crop className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setShowText(!showText)} className={`rounded p-1.5 transition-colors ${showText ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`} title="Text Overlay"><Type className="h-3.5 w-3.5" /></button>
                  <div className="w-px h-4 bg-border mx-0.5" />
                  <button onClick={() => setShowSaveDialog(!showSaveDialog)} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Save Workflow"><Save className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setShowLoadDialog(!showLoadDialog)} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Load Workflow"><FolderOpen className="h-3.5 w-3.5" /></button>
                  <div className="w-px h-4 bg-border mx-0.5" />
                  <button onClick={() => { setOptions({ ...DEFAULT_OPTIONS }); pushHistory({ ...DEFAULT_OPTIONS }); }} className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Reset All"><RotateCcw className="h-3.5 w-3.5" /></button>
                  <div className="flex-1" />
                  <span className="text-[10px] text-muted-foreground tabular-nums">{historyIdx + 1}/{history.length}</span>
                </div>

                {/* Save/Load dialogs */}
                {showSaveDialog && (
                  <div className="rounded-lg border border-border bg-card p-3 space-y-2">
                    <input type="text" placeholder="Workflow name..." value={workflowName} onChange={(e) => setWorkflowName(e.target.value)}
                      className="w-full rounded border border-border bg-muted px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                    <button onClick={saveWorkflow} className="w-full rounded bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">Save</button>
                  </div>
                )}
                {showLoadDialog && (
                  <div className="rounded-lg border border-border bg-card p-3 space-y-2 max-h-40 overflow-y-auto">
                    {savedWorkflows.length === 0 ? <p className="text-xs text-muted-foreground text-center py-2">No saved workflows</p> : (
                      savedWorkflows.map((wf, i) => (
                        <div key={i} className="flex items-center justify-between gap-2">
                          <button onClick={() => loadWorkflow(wf)} className="text-sm text-foreground hover:text-primary transition-colors truncate flex-1 text-left">{wf.name}</button>
                          <button onClick={() => deleteWorkflow(i)} className="text-xs text-destructive hover:opacity-70">✕</button>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Text overlay panel */}
                {showText && (
                  <div className="rounded-lg border border-border bg-card p-3">
                    <SectionHeader>Text Overlay</SectionHeader>
                    <TextOverlayTool layers={textLayers} onChange={setTextLayers} containerRef={previewContainerRef} />
                  </div>
                )}

                {/* Size & DPI */}
                {image && (
                  <ImageSizeControls
                    originalWidth={image.naturalWidth}
                    originalHeight={image.naturalHeight}
                    onSizeChange={(w, h) => { setOutputWidth(w); setOutputHeight(h); }}
                    onDpiChange={setDpi}
                    dpi={dpi}
                  />
                )}

                <VisionAnalysis analysis={analysis} onApplyRecommendation={applyRecommendedMaterial} />

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-card border border-border p-0.5 text-[11px]">
                  {TABS.map((tab) => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                      className={`rounded-md px-1 py-1.5 capitalize transition-colors ${activeTab === tab.id ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground"}`}>
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Histogram */}
                <Histogram imageData={processedImageData} />

                {/* Tab content */}
                <div className="space-y-2">
                  {activeTab === "adjust" && (
                    <>
                      <div>
                        <SectionHeader>Material Preset</SectionHeader>
                        <select onChange={(e) => {
                          const preset = MATERIAL_PRESETS.find(p => p.id === e.target.value);
                          if (preset) { const o = optionsFromPreset(preset); setOptions(o); pushHistory(o); }
                        }} className="w-full rounded border border-border bg-muted px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                          <option value="">Custom</option>
                          {materialCategories.map(cat => (
                            <optgroup key={cat} label={cat}>
                              {MATERIAL_PRESETS.filter(p => p.category === cat).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                      <button onClick={handleAutoLevels} className="w-full rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors">⚡ Auto Levels</button>
                      <div className="flex gap-1">
                        <button onClick={() => { setOptions({ ...DEFAULT_OPTIONS }); pushHistory({ ...DEFAULT_OPTIONS }); }}
                          className="flex-1 rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">Reset to Zero</button>
                        <button onClick={() => {
                          if (image) {
                            try {
                              const a = analyzeImage(image);
                              const smartOpts: ProcessingOptions = { ...DEFAULT_OPTIONS, brightness: a.suggestedBrightness, contrast: a.suggestedContrast, gamma: a.suggestedGamma, threshold: a.suggestedThreshold, sharpness: a.suggestedSharpness, ditherStrength: a.suggestedDitherStrength, noiseReduction: a.suggestedNoiseReduction, midtoneBalance: a.suggestedMidtoneBalance, highlightProtection: a.suggestedHighlightProtection, shadowDetail: a.suggestedShadowDetail };
                              setOptions(smartOpts); pushHistory(smartOpts);
                            } catch { setOptions({ ...DEFAULT_OPTIONS }); pushHistory({ ...DEFAULT_OPTIONS }); }
                          }
                        }}
                          className="flex-1 rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">Smart Defaults</button>
                      </div>
                      <SliderControl label="Brightness" value={options.brightness} min={-100} max={100} step={1} onChange={v => updateOption("brightness", v)} tooltip={SLIDER_TOOLTIPS.brightness} defaultValue={0} />
                      <SliderControl label="Contrast" value={options.contrast} min={-100} max={100} step={1} onChange={v => updateOption("contrast", v)} tooltip={SLIDER_TOOLTIPS.contrast} defaultValue={0} />
                      <SliderControl label="Gamma" value={options.gamma} min={0.1} max={3.0} step={0.01} onChange={v => updateOption("gamma", v)} tooltip={SLIDER_TOOLTIPS.gamma} defaultValue={1.0} />
                      <SliderControl label="Sharpness" value={options.sharpness} min={0} max={100} step={1} onChange={v => updateOption("sharpness", v)} tooltip={SLIDER_TOOLTIPS.sharpness} defaultValue={0} />
                      <SliderControl label="Blur" value={options.blur} min={0} max={10} step={0.25} onChange={v => updateOption("blur", v)} tooltip={SLIDER_TOOLTIPS.blur} defaultValue={0} />
                      <SliderControl label="Threshold" value={options.threshold} min={0} max={255} step={1} onChange={v => updateOption("threshold", v)} tooltip={SLIDER_TOOLTIPS.threshold} defaultValue={128} />
                      <SliderControl label="Posterize Levels" value={options.posterize} min={0} max={16} step={1} onChange={v => updateOption("posterize", v)} tooltip={SLIDER_TOOLTIPS.posterize} defaultValue={0} />
                      <SectionHeader>Unsharp Mask</SectionHeader>
                      <SliderControl label="USM Radius" value={options.unsharpRadius} min={0} max={10} step={0.25} onChange={v => updateOption("unsharpRadius", v)} tooltip={SLIDER_TOOLTIPS.unsharpRadius} defaultValue={0} />
                      <SliderControl label="USM Amount" value={options.unsharpAmount} min={0} max={300} step={5} onChange={v => updateOption("unsharpAmount", v)} unit="%" tooltip={SLIDER_TOOLTIPS.unsharpAmount} defaultValue={0} />
                      <SectionHeader>Noise Reduction</SectionHeader>
                      <SliderControl label="Noise Reduction" value={options.noiseReduction} min={0} max={100} step={5} onChange={v => updateOption("noiseReduction", v)} tooltip={SLIDER_TOOLTIPS.noiseReduction} defaultValue={0} />
                    </>
                  )}

                  {activeTab === "curves" && (
                    <>
                      <SectionHeader>Tone Curves</SectionHeader>
                      <SliderControl label="Shadows" value={options.curveShadows} min={-100} max={100} step={1} onChange={v => updateOption("curveShadows", v)} tooltip={SLIDER_TOOLTIPS.curveShadows} />
                      <SliderControl label="Midtones" value={options.curveMidtones} min={-100} max={100} step={1} onChange={v => updateOption("curveMidtones", v)} tooltip={SLIDER_TOOLTIPS.curveMidtones} />
                      <SliderControl label="Highlights" value={options.curveHighlights} min={-100} max={100} step={1} onChange={v => updateOption("curveHighlights", v)} tooltip={SLIDER_TOOLTIPS.curveHighlights} />
                      <SectionHeader>Dynamic Range</SectionHeader>
                      <SliderControl label="Midtone Balance" value={options.midtoneBalance} min={-50} max={50} step={1} onChange={v => updateOption("midtoneBalance", v)} tooltip={SLIDER_TOOLTIPS.midtoneBalance} />
                      <SliderControl label="Highlight Protection" value={options.highlightProtection} min={0} max={100} step={1} onChange={v => updateOption("highlightProtection", v)} tooltip={SLIDER_TOOLTIPS.highlightProtection} />
                      <SliderControl label="Shadow Detail" value={options.shadowDetail} min={0} max={100} step={1} onChange={v => updateOption("shadowDetail", v)} tooltip={SLIDER_TOOLTIPS.shadowDetail} />
                    </>
                  )}

                  {activeTab === "dither" && (
                    <>
                      <CheckboxControl label="Enable Dithering" checked={options.ditherEnabled} onChange={v => updateOption("ditherEnabled", v)} />
                      {options.ditherEnabled && (
                        <div className="space-y-2">
                          <SectionHeader>A++++ Enhancements</SectionHeader>
                          <SliderControl label="Dot Gain Compensation" value={options.dotGain} min={0} max={50} step={1} onChange={v => updateOption("dotGain", v)} unit="%" tooltip={SLIDER_TOOLTIPS.dotGain} defaultValue={0} />
                          <CheckboxControl label="Adaptive Dithering" checked={options.adaptiveDithering} onChange={v => updateOption("adaptiveDithering", v)} description="Intensity-aware diffusion weights" />
                          {options.dithering === "green-noise" && (
                            <SliderControl label="Green Noise Cluster" value={options.greenNoiseSize} min={1} max={8} step={0.5} onChange={v => updateOption("greenNoiseSize", v)} tooltip={SLIDER_TOOLTIPS.greenNoiseSize} defaultValue={2} />
                          )}
                          <div className="h-2" />
                          <SectionHeader>General Controls</SectionHeader>
                          <SliderControl label="Dither Strength" value={options.ditherStrength} min={5} max={100} step={1} onChange={v => updateOption("ditherStrength", v)} unit="%" tooltip={SLIDER_TOOLTIPS.ditherStrength} />
                          <SliderControl label="Dot Size" value={options.dotSize} min={1} max={12} step={0.5} onChange={v => updateOption("dotSize", v)} tooltip={SLIDER_TOOLTIPS.dotSize} />
                          <SliderControl label="Line Spacing" value={options.lineSpacing} min={1} max={24} step={0.5} onChange={v => updateOption("lineSpacing", v)} unit="px" tooltip={SLIDER_TOOLTIPS.lineSpacing} />
                          <SliderControl label="Pattern Angle" value={options.angle} min={0} max={180} step={1} onChange={v => updateOption("angle", v)} unit="°" tooltip={SLIDER_TOOLTIPS.angle} />
                          {DITHER_CATEGORIES.map(cat => (
                            <div key={cat}>
                              <SectionHeader>{cat}</SectionHeader>
                              <div className="space-y-0.5">
                                {DITHERING_OPTIONS.filter(d => d.category === cat).map(d => (
                                  <button key={d.value} onClick={() => updateOption("dithering", d.value)}
                                    className={`w-full text-left rounded px-2.5 py-1.5 text-xs transition-colors ${
                                      options.dithering === d.value
                                        ? "bg-primary/20 text-primary border border-primary/30"
                                        : "text-foreground hover:bg-muted"
                                    }`}>
                                    <span className="font-medium">{d.label}</span>
                                    <span className="text-muted-foreground ml-1.5">— {d.desc}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "effects" && (
                    <div className="space-y-2">
                      <SectionHeader>Color & Tone</SectionHeader>
                      <CheckboxControl label="Grayscale" checked={options.grayscale} onChange={v => updateOption("grayscale", v)} description="Convert to grayscale" />
                      <CheckboxControl label="Invert" checked={options.invert} onChange={v => updateOption("invert", v)} description="Invert for dark materials" />
                      <SectionHeader>Detection</SectionHeader>
                      <CheckboxControl label="Edge Detection (Sobel)" checked={options.edgeDetection} onChange={v => updateOption("edgeDetection", v)} description="Extract edges as line art" />
                      <CheckboxControl label="Line Art Mode" checked={options.lineArtMode} onChange={v => updateOption("lineArtMode", v)} description="Clean line drawing extraction" />
                      {options.lineArtMode && (
                        <SliderControl label="Line Thickness" value={options.lineArtThickness} min={1} max={5} step={0.5} onChange={v => updateOption("lineArtThickness", v)} tooltip={SLIDER_TOOLTIPS.lineArtThickness} />
                      )}
                      <SectionHeader>Morphology</SectionHeader>
                      <SliderControl label="Erode (thin lines)" value={options.erode} min={0} max={5} step={1} onChange={v => updateOption("erode", v)} tooltip={SLIDER_TOOLTIPS.erode} />
                      <SliderControl label="Dilate (thicken lines)" value={options.dilate} min={0} max={5} step={1} onChange={v => updateOption("dilate", v)} tooltip={SLIDER_TOOLTIPS.dilate} />
                    </div>
                  )}

                  {activeTab === "tools" && (
                    <div className="space-y-2">
                      <SectionHeader>3D Illusion Generator</SectionHeader>
                      <select value={illusion3DStyle} onChange={(e) => setIllusion3DStyle(e.target.value as any)}
                        className="w-full rounded border border-border bg-muted px-2 py-1.5 text-sm text-foreground">
                        <option value="lithophane">Lithophane</option>
                        <option value="emboss">Emboss</option>
                        <option value="relief">Relief</option>
                      </select>
                      <SliderControl label="3D Depth" value={illusion3DDepth} min={5} max={80} step={1} onChange={v => setIllusion3DDepth(v)} tooltip={SLIDER_TOOLTIPS.depth} />
                      <button onClick={handleExport3D} className="w-full flex items-center justify-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors">
                        <Box className="h-3.5 w-3.5" /> Generate & Download 3D
                      </button>
                      <SectionHeader>SVG Vector Export</SectionHeader>
                      <select value={svgMode} onChange={(e) => setSvgMode(e.target.value as any)}
                        className="w-full rounded border border-border bg-muted px-2 py-1.5 text-sm text-foreground">
                        <option value="trace">Contour Trace</option>
                        <option value="stipple">Stipple Dots</option>
                        <option value="lines">Horizontal Lines</option>
                      </select>
                      <button onClick={handleExportSVG} disabled={!processedImageData} className="w-full flex items-center justify-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors disabled:opacity-40">
                        <FileCode className="h-3.5 w-3.5" /> Export SVG
                      </button>
                      <SectionHeader>Saved Workflows</SectionHeader>
                      {savedWorkflows.map((wf, i) => (
                        <button key={i} onClick={() => loadWorkflow(wf)} className="w-full text-left rounded border border-border bg-card p-2 hover:border-primary/40 transition-colors">
                          <p className="text-xs font-medium text-foreground">{wf.name}</p>
                          <p className="text-[10px] text-muted-foreground">B:{wf.options.brightness} C:{wf.options.contrast} — {wf.options.dithering}</p>
                        </button>
                      ))}
                      {savedWorkflows.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">No workflows saved yet</p>}
                    </div>
                  )}

                  {activeTab === "export" && (
                    <div className="space-y-2">
                      <SectionHeader>Download</SectionHeader>
                      {processedImageData && (
                        <>
                          <button onClick={handleDownloadPNG}
                            className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                            <Download className="h-4 w-4" /> Download PNG
                          </button>
                          <button onClick={handleDownloadBMP}
                            className="w-full flex items-center justify-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors">
                            Download BMP
                          </button>
                        </>
                      )}
                      <SectionHeader>SVG Vector</SectionHeader>
                      <select value={svgMode} onChange={(e) => setSvgMode(e.target.value as any)} className="w-full rounded border border-border bg-muted px-2 py-1.5 text-sm text-foreground">
                        <option value="trace">Contour Trace</option>
                        <option value="stipple">Stipple Dots</option>
                        <option value="lines">Horizontal Lines</option>
                      </select>
                      <button onClick={handleExportSVG} disabled={!processedImageData}
                        className="w-full flex items-center justify-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors disabled:opacity-40">
                        <FileCode className="h-3.5 w-3.5" /> Export SVG
                      </button>
                      <SectionHeader>3D Illusion</SectionHeader>
                      <select value={illusion3DStyle} onChange={(e) => setIllusion3DStyle(e.target.value as any)} className="w-full rounded border border-border bg-muted px-2 py-1.5 text-sm text-foreground">
                        <option value="lithophane">Lithophane</option>
                        <option value="emboss">Emboss</option>
                        <option value="relief">Relief</option>
                      </select>
                      <SliderControl label="Depth" value={illusion3DDepth} min={5} max={80} step={1} onChange={v => setIllusion3DDepth(v)} tooltip={SLIDER_TOOLTIPS.depth} />
                      <button onClick={handleExport3D} className="w-full flex items-center justify-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors">
                        <Box className="h-3.5 w-3.5" /> Generate 3D Image
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick download & new image */}
                <div className="sticky bottom-0 bg-background pt-2 space-y-1.5 border-t border-border">
                  {processedImageData && (
                    <button onClick={handleDownloadPNG}
                      className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                      <Download className="h-4 w-4" /> Download PNG
                    </button>
                  )}
                  <button onClick={() => { setImage(null); setProcessedImageData(null); setTextLayers([]); }}
                    className="w-full rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground hover:bg-muted transition-colors">
                    Upload New Image
                  </button>
                </div>
              </div>

              {/* ===== RIGHT PANEL: CANVAS PREVIEW ===== */}
              <div className="min-h-0" ref={previewContainerRef}>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
                    <button onClick={() => setPreviewMode("dither")}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-colors ${previewMode === "dither" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Dither</button>
                    <button onClick={() => setPreviewMode("simulation")}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-colors ${previewMode === "simulation" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Material</button>
                  </div>
                  {previewMode === "simulation" && (
                    <select value={simulationMaterial} onChange={(e) => setSimulationMaterial(e.target.value)}
                      className="rounded border border-border bg-card px-2 py-1 text-[10px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary h-7">
                      {materialCategories.map(cat => (
                        <optgroup key={cat} label={cat}>
                          {MATERIAL_PRESETS.filter(p => p.category === cat).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  )}
                  <div className="w-px h-4 bg-border mx-1" />
                  <button onClick={() => setZoom(z => Math.max(25, z - 25))} className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"><ZoomOut className="h-4 w-4" /></button>
                  <span className="text-xs text-muted-foreground tabular-nums w-10 text-center">{zoom}%</span>
                  <button onClick={() => setZoom(z => Math.min(400, z + 25))} className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"><ZoomIn className="h-4 w-4" /></button>
                  <button onClick={() => setZoom(100)} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Fit</button>
                  {processing && (
                    <div className="flex items-center gap-1.5 ml-2">
                      <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                      <span className="text-xs text-muted-foreground">Processing...</span>
                    </div>
                  )}
                  {processedImageData && (
                    <span className="text-[10px] text-muted-foreground ml-auto hidden sm:inline">{processedImageData.width}×{processedImageData.height}px @ {dpi} DPI</span>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-3 overflow-auto max-h-[calc(100vh-160px)]">
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground mb-1 uppercase tracking-wider">Original</p>
                    <div className="rounded-lg border border-border overflow-hidden bg-card">
                      <canvas
                        ref={originalCanvasRef}
                        className="w-full h-auto"
                        style={{
                          imageRendering: zoom > 100 ? "pixelated" : "auto",
                          transform: `scale(${zoom / 100})`,
                          transformOrigin: "top left",
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium text-primary mb-1 uppercase tracking-wider">Processed</p>
                    <div ref={processedContainerRef} className="rounded-lg border border-primary/30 overflow-hidden bg-card relative">
                      <canvas
                        ref={processedCanvasRef}
                        className="w-full h-auto"
                        style={{
                          imageRendering: "pixelated",
                          transform: `scale(${zoom / 100})`,
                          transformOrigin: "top left",
                        }}
                      />
                      {/* Text overlay preview on processed canvas */}
                      {textLayers.map(l => (
                        <DraggableTextLayer
                          key={l.id}
                          layer={l}
                          containerRef={processedContainerRef}
                          onUpdate={(id, updates) => setTextLayers(layers => layers.map(la => la.id === id ? { ...la, ...updates } : la))}
                          onSelect={() => {}}
                          isSelected={false}
                          imageWidth={outputWidth || image?.naturalWidth || 800}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdvancedModePage;
