import Layout from "@/components/Layout";
import ImageUpload from "@/components/ImageUpload";
import UsageBanner from "@/components/UsageBanner";
import ImageSizeControls from "@/components/ImageSizeControls";
import ImageCropTool from "@/components/ImageCropTool";
import TextOverlayTool, { bakeTextLayers, DraggableTextLayer, type TextLayer } from "@/components/TextOverlayTool";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import { useState, useCallback, useRef, useEffect } from "react";
import { Download, ArrowRight, Loader as Loader2, Check, Crop, Type, Sparkles } from "lucide-react";
import { canProcess, recordUsage } from "@/lib/usageLimit";
import { readDeepLink } from "@/lib/deepLink";
import { showUpgradeNudge } from "@/lib/upgradeNudge";
import { analyzeImage, type ImageAnalysis } from "@/lib/imageAnalysis";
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
} from "@/lib/imageProcessing";

const OneClickPage = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [processedUrl, setProcessedUrl] = useState<string>("");
  const [selectedMaterial, setSelectedMaterial] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showCrop, setShowCrop] = useState(false);
  const [showText, setShowText] = useState(false);
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [outputWidth, setOutputWidth] = useState(0);
  const [outputHeight, setOutputHeight] = useState(0);
  const [dpi, setDpi] = useState(300);
  const previewRef = useRef<HTMLDivElement>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);

  const materialCategories = [...new Set(MATERIAL_PRESETS.map(p => p.category))];

  const handleImageLoaded = useCallback(async (img: HTMLImageElement) => {
    if (!canProcess()) return;
    await recordUsage();
    setImage(img);
    setOriginalUrl(img.src);
    setSelectedMaterial("");
    setOutputWidth(img.naturalWidth);
    setOutputHeight(img.naturalHeight);
    setStep(2);
    // Auto-analyze image for smart material recommendation
    try { setAnalysis(analyzeImage(img)); } catch {}
  }, []);

  const handleCrop = (croppedImg: HTMLImageElement) => {
    setImage(croppedImg);
    setOriginalUrl(croppedImg.src);
    setOutputWidth(croppedImg.naturalWidth);
    setOutputHeight(croppedImg.naturalHeight);
    setShowCrop(false);
  };

  const handleMaterialSelect = useCallback((presetId: string) => {
    if (!image) return;
    setSelectedMaterial(presetId);
    setProcessing(true);
    requestAnimationFrame(() => {
      setTimeout(() => {
        const preset = MATERIAL_PRESETS.find((p) => p.id === presetId)!;
        const options = optionsFromPreset(preset);
        let imgData = getImageData(image, 1400);
        if (outputWidth > 0 && outputHeight > 0 && (outputWidth !== imgData.width || outputHeight !== imgData.height)) {
          imgData = resizeImageData(imgData, Math.min(outputWidth, 1400), Math.min(outputHeight, 1400));
        }
        const processed = processImage(imgData, options);
        const url = imageDataToDataURL(processed);
        setProcessedUrl(url);
        setProcessing(false);
        setStep(3);
      }, 50);
    });
  }, [image, outputWidth, outputHeight]);

  // Deep link (?material=slate): process with that material as soon as an image is uploaded.
  const deepLinkMaterial = useRef(readDeepLink().material);
  useEffect(() => {
    if (step === 2 && image && deepLinkMaterial.current) {
      const id = deepLinkMaterial.current;
      deepLinkMaterial.current = undefined;
      handleMaterialSelect(id);
    }
  }, [step, image, handleMaterialSelect]);

  const getProcessedOutputForExport = useCallback(() => {
    if (!image || !selectedMaterial) return null;
    const preset = MATERIAL_PRESETS.find((p) => p.id === selectedMaterial);
    if (!preset) return null;
    const source = outputWidth > 0 && outputHeight > 0
      ? getImageDataAtSize(image, outputWidth, outputHeight)
      : getImageData(image);
    return processImage(source, optionsFromPreset(preset));
  }, [image, outputWidth, outputHeight, selectedMaterial]);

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

  return (
    <Layout>
      <section className="py-6">
        <div className="container max-w-4xl">
          <UsageBanner />
          <div className="text-center mt-4 mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-1">Auto Mode</h1>
            <p className="text-sm text-muted-foreground">Upload → Pick Material → Download. Done in seconds.</p>
          </div>

          {/* Steps */}
          <div className="flex items-center justify-center gap-3 mb-8">
            {[{ num: 1, label: "Upload" }, { num: 2, label: "Material" }, { num: 3, label: "Download" }].map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                  step >= s.num ? "bg-primary/20 text-primary font-semibold" : "bg-secondary text-muted-foreground"
                }`}>
                  {step > s.num ? <Check className="h-3 w-3" /> : <span className="h-4 w-4 rounded-full bg-primary/30 flex items-center justify-center text-[10px] font-bold">{s.num}</span>}
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {showCrop && image ? (
            <ImageCropTool imageSrc={originalUrl} onCrop={handleCrop} onCancel={() => setShowCrop(false)} />
          ) : (
            <>
              {/* Upload */}
              <div className="mb-6">
                <ImageUpload onImageLoaded={handleImageLoaded} className="max-w-lg mx-auto" />
              </div>

              {/* Pre-processing tools */}
              {step >= 2 && image && (
                <div className="mb-6 grid md:grid-cols-[1fr_280px] gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground mb-3">Select material</h2>
                    {materialCategories.map(cat => (
                      <div key={cat} className="mb-4">
                        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-2">{cat}</p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {MATERIAL_PRESETS.filter(p => p.category === cat).map((preset) => {
                            const isRecommended = analysis?.recommendedMaterialId === preset.id;
                            return (
                              <button key={preset.id} onClick={() => handleMaterialSelect(preset.id)} disabled={processing}
                                className={`rounded-lg border p-2.5 text-left transition-all text-xs relative ${
                                  selectedMaterial === preset.id ? "border-primary bg-primary/10 ring-1 ring-primary" : isRecommended ? "border-primary/40 bg-primary/5 hover:border-primary/60" : "border-border bg-card hover:border-primary/40"
                                } ${processing ? "opacity-50" : ""}`}>
                                {isRecommended && (
                                  <div className="absolute -top-2 -right-1 bg-primary text-primary-foreground text-[8px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                                    <Sparkles className="h-2 w-2" /> REC
                                  </div>
                                )}
                                <p className="font-semibold text-foreground truncate">{preset.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{preset.description}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <ImageSizeControls
                      originalWidth={image.naturalWidth}
                      originalHeight={image.naturalHeight}
                      onSizeChange={(w, h) => { setOutputWidth(w); setOutputHeight(h); }}
                      onDpiChange={setDpi}
                      dpi={dpi}
                    />
                    <div className="flex gap-2">
                      <button onClick={() => setShowCrop(true)} className="flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground hover:bg-muted transition-colors">
                        <Crop className="h-3 w-3" /> Crop
                      </button>
                      <button onClick={() => setShowText(!showText)} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${showText ? "bg-primary/20 text-primary" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}>
                        <Type className="h-3 w-3" /> Text
                      </button>
                    </div>
                    {showText && (
                      <TextOverlayTool layers={textLayers} onChange={setTextLayers} containerRef={previewRef} />
                    )}
                  </div>
                </div>
              )}

              {processing && (
                <div className="flex items-center justify-center gap-3 py-6">
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                  <span className="text-sm text-muted-foreground">Processing...</span>
                </div>
              )}

              {step === 3 && processedUrl && !processing && (
                <div className="animate-fade-in-up" ref={previewRef}>
                  <h2 className="text-sm font-semibold text-foreground mb-3">Result</h2>
                  <div className="relative">
                    <BeforeAfterSlider beforeSrc={originalUrl} afterSrc={processedUrl} beforeLabel="Original"
                      afterLabel={`Optimized for ${MATERIAL_PRESETS.find(p => p.id === selectedMaterial)?.name}`} />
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
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleDownload}
                      className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                      <Download className="h-4 w-4" /> Download PNG
                    </button>
                    <button onClick={() => { setStep(2); setProcessedUrl(""); setSelectedMaterial(""); }}
                      className="rounded-lg bg-secondary px-5 py-2.5 text-sm text-secondary-foreground hover:bg-muted transition-colors">
                      Try Different Material
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default OneClickPage;
