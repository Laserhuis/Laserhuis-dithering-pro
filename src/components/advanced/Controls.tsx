import { useState } from "react";
import { type ProcessingOptions } from "@/lib/imageProcessing";
import { Info, RotateCcw } from "lucide-react";

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  unit?: string;
  tooltip?: string;
  defaultValue?: number;
}

export const SliderControl = ({ label, value, min, max, step, onChange, unit, tooltip, defaultValue }: SliderControlProps) => {
  const [showTip, setShowTip] = useState(false);
  const hasDefault = defaultValue !== undefined;
  const isDefault = hasDefault && value === defaultValue;

  return (
    <div>
      <div className="flex justify-between items-center mb-0.5">
        <div className="flex items-center gap-1">
          <label className="text-xs font-medium text-foreground">{label}</label>
          {tooltip && (
            <div className="relative inline-block">
              <button
                type="button"
                className="text-muted-foreground hover:text-primary transition-colors p-0"
                onMouseEnter={() => setShowTip(true)}
                onMouseLeave={() => setShowTip(false)}
                onClick={() => setShowTip(!showTip)}
              >
                <Info className="h-3 w-3" />
              </button>
              {showTip && (
                <div className="absolute z-50 bottom-full left-0 mb-1.5 w-52 rounded-md border border-border bg-popover px-2.5 py-1.5 text-[10px] text-popover-foreground shadow-md">
                  {tooltip}
                  <div className="absolute top-full left-4 -mt-px w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-border" />
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground tabular-nums w-12 text-right">
            {value.toFixed(step < 1 ? 2 : 0)}{unit || ""}
          </span>
          {hasDefault && !isDefault && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              className="text-muted-foreground hover:text-primary transition-colors p-0"
              title={`Reset to ${defaultValue}`}
            >
              <RotateCcw className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      </div>
      <input
        type="range" min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-primary h-1.5"
      />
    </div>
  );
};

interface CheckboxControlProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
}

export const CheckboxControl = ({ label, checked, onChange, description }: CheckboxControlProps) => (
  <label className="flex items-start gap-2 cursor-pointer group">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-primary mt-0.5" />
    <div>
      <span className="text-sm text-foreground group-hover:text-primary transition-colors">{label}</span>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  </label>
);

export const SectionHeader = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-1">{children}</h3>
);
