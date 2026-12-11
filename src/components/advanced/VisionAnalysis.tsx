import { Activity, Sun, Moon, Zap, User, Image as ImageIcon, ShieldCheck } from "lucide-react";
import { MATERIAL_PRESETS } from "@/lib/imageProcessing";
import type { ImageAnalysis } from "@/lib/imageAnalysis";

interface VisionAnalysisProps {
  analysis: ImageAnalysis | null;
  onApplyRecommendation?: (materialId: string) => void;
}

const VisionAnalysis = ({ analysis, onApplyRecommendation }: VisionAnalysisProps) => {
  if (!analysis) return null;
  const material = MATERIAL_PRESETS.find((m) => m.id === analysis.recommendedMaterialId);
  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2.5 animate-in fade-in slide-in-from-top-1">
      <div className="flex items-center gap-2 text-primary">
        <Activity className="h-4 w-4" />
        <h3 className="text-xs font-bold uppercase tracking-tight">Vision Analysis</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          {analysis.isHighKey ? <Sun className="h-3 w-3 text-yellow-500" /> : analysis.isLowKey ? <Moon className="h-3 w-3 text-blue-500" /> : <Sun className="h-3 w-3 opacity-50" />}
          <span>{analysis.isHighKey ? "High Key" : analysis.isLowKey ? "Low Key" : "Balanced"}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Zap className="h-3 w-3 text-orange-500" />
          <span>{analysis.isHighContrast ? "High" : analysis.isLowContrast ? "Low" : "Medium"} Contrast</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          {analysis.isPortrait ? <User className="h-3 w-3 text-purple-500" /> : <ImageIcon className="h-3 w-3 opacity-50" />}
          <span>{analysis.isPortrait ? "Portrait detected" : "Landscape/Object"}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3 text-green-500" />
          <span>{analysis.hasDetail ? "High detail" : "Soft tones"}</span>
        </div>
      </div>
      {material && (
        <div className="pt-1 border-t border-primary/10">
          <p className="text-[10px] font-medium text-primary mb-1.5">Recommended material:</p>
          <button
            onClick={() => onApplyRecommendation?.(material.id)}
            className="w-full flex items-center justify-between gap-2 rounded border border-primary/30 bg-background px-2 py-1.5 hover:bg-primary/5 transition-colors group"
          >
            <div className="text-left overflow-hidden">
              <p className="text-[11px] font-bold text-foreground truncate">{material.name}</p>
              <p className="text-[9px] text-muted-foreground truncate">{material.description}</p>
            </div>
            <div className="flex-shrink-0 bg-primary/10 rounded px-1 py-0.5 text-[9px] font-bold text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">Apply</div>
          </button>
        </div>
      )}
    </div>
  );
};

export default VisionAnalysis;
