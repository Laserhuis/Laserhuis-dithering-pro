import { useState, useEffect } from "react";

export type SizeUnit = "px" | "mm" | "inch";

interface ImageSizeControlsProps {
  originalWidth: number;
  originalHeight: number;
  onSizeChange: (width: number, height: number) => void;
  onDpiChange: (dpi: number) => void;
  dpi: number;
}

const ImageSizeControls = ({ originalWidth, originalHeight, onSizeChange, onDpiChange, dpi }: ImageSizeControlsProps) => {
  const [widthPx, setWidthPx] = useState(originalWidth);
  const [heightPx, setHeightPx] = useState(originalHeight);
  const [lockAspect, setLockAspect] = useState(true);
  const [unit, setUnit] = useState<SizeUnit>("px");
  const aspect = originalWidth / originalHeight;

  // Store display strings separately to allow free typing
  const [widthStr, setWidthStr] = useState("");
  const [heightStr, setHeightStr] = useState("");

  useEffect(() => {
    setWidthPx(originalWidth);
    setHeightPx(originalHeight);
  }, [originalWidth, originalHeight]);

  // Update display strings when px values or unit changes
  useEffect(() => {
    setWidthStr(pxToDisplayStr(widthPx));
    setHeightStr(pxToDisplayStr(heightPx));
  }, [widthPx, heightPx, unit, dpi]);

  function pxToDisplay(px: number, activeUnit: SizeUnit = unit, activeDpi: number = dpi): number {
    if (activeUnit === "mm") return px / activeDpi * 25.4;
    if (activeUnit === "inch") return px / activeDpi;
    return px;
  }

  function pxToDisplayStr(px: number, activeUnit: SizeUnit = unit, activeDpi: number = dpi): string {
    if (activeUnit === "mm") return (px / activeDpi * 25.4).toFixed(2);
    if (activeUnit === "inch") return (px / activeDpi).toFixed(3);
    return Math.round(px).toString();
  }

  function displayToPx(val: number, activeUnit: SizeUnit = unit, activeDpi: number = dpi): number {
    if (activeUnit === "mm") return Math.round(val / 25.4 * activeDpi);
    if (activeUnit === "inch") return Math.round(val * activeDpi);
    return Math.round(val);
  }

  function parseDisplayValue(str: string): number | null {
    const normalized = str.trim().replace(/,/g, ".").replace(/[^0-9.+-]/g, "");
    if (!normalized) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const syncSize = (nextWidthPx: number, nextHeightPx: number) => {
    setWidthPx(nextWidthPx);
    setHeightPx(nextHeightPx);
    onSizeChange(nextWidthPx, nextHeightPx);
  };

  const commitWidth = (str: string) => {
    const val = parseDisplayValue(str);
    if (val === null || val <= 0) {
      setWidthStr(pxToDisplayStr(widthPx));
      return;
    }
    const nextWidthPx = Math.max(1, displayToPx(val));
    const nextHeightPx = lockAspect ? Math.max(1, Math.round(nextWidthPx / aspect)) : heightPx;
    syncSize(nextWidthPx, nextHeightPx);
  };

  const commitHeight = (str: string) => {
    const val = parseDisplayValue(str);
    if (val === null || val <= 0) {
      setHeightStr(pxToDisplayStr(heightPx));
      return;
    }
    const nextHeightPx = Math.max(1, displayToPx(val));
    const nextWidthPx = lockAspect ? Math.max(1, Math.round(nextHeightPx * aspect)) : widthPx;
    syncSize(nextWidthPx, nextHeightPx);
  };

  const handleDpiSelect = (nextDpi: number) => {
    if (!Number.isFinite(nextDpi) || nextDpi <= 0 || nextDpi === dpi) return;

    if (unit !== "px") {
      const currentWidthDisplay = pxToDisplay(widthPx, unit, dpi);
      const currentHeightDisplay = pxToDisplay(heightPx, unit, dpi);
      const nextWidthPx = Math.max(1, displayToPx(currentWidthDisplay, unit, nextDpi));
      const nextHeightPx = Math.max(1, displayToPx(currentHeightDisplay, unit, nextDpi));
      syncSize(nextWidthPx, nextHeightPx);
    }

    onDpiChange(nextDpi);
  };

  const widthMM = ((widthPx / dpi) * 25.4).toFixed(1);
  const heightMM = ((heightPx / dpi) * 25.4).toFixed(1);
  const widthInch = (widthPx / dpi).toFixed(2);
  const heightInch = (heightPx / dpi).toFixed(2);

  return (
    <div className="rounded-lg border border-border bg-card p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Size & DPI</p>
        <div className="flex rounded-md border border-border overflow-hidden text-[10px]">
          {(["px", "mm", "inch"] as SizeUnit[]).map((u) => (
            <button key={u} type="button" onClick={() => setUnit(u)}
              className={`px-2 py-0.5 transition-colors ${unit === u ? "bg-primary text-primary-foreground font-semibold" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {u}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-muted-foreground">Width ({unit})</label>
          <input
            type="text"
            inputMode="decimal"
            value={widthStr}
            onChange={e => setWidthStr(e.target.value)}
            onBlur={e => commitWidth(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitWidth(widthStr);
              }
            }}
            className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">Height ({unit})</label>
          <input
            type="text"
            inputMode="decimal"
            value={heightStr}
            onChange={e => setHeightStr(e.target.value)}
            onBlur={e => commitHeight(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitHeight(heightStr);
              }
            }}
            className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 cursor-pointer text-xs text-foreground">
          <input type="checkbox" checked={lockAspect} onChange={e => setLockAspect(e.target.checked)} className="accent-primary" />
          Lock aspect ratio
        </label>
      </div>
      <div>
        <label className="text-[10px] text-muted-foreground">DPI</label>
        <select value={dpi} onChange={e => handleDpiSelect(parseInt(e.target.value, 10))}
          className="w-full rounded border border-border bg-muted px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
          {[72, 150, 200, 254, 300, 508, 600, 1000, 1200].map(d => (
            <option key={d} value={d}>{d} DPI</option>
          ))}
        </select>
      </div>
      <p className="text-[10px] text-muted-foreground">
        {widthPx}×{heightPx}px • {widthMM}×{heightMM}mm • {widthInch}×{heightInch}″
      </p>
    </div>
  );
};

export default ImageSizeControls;
