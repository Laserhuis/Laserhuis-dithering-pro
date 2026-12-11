import { MATERIAL_PRESETS, type DitheringAlgorithm } from "@/lib/imageProcessing";
import { DITHERING_OPTIONS } from "@/components/advanced/DitheringOptions";

/**
 * Deep links from laserhuis.com content pages, e.g.
 *   /laser-image-preparation/one-click?material=slate&utm_source=laserhuis.com&utm_campaign=slate-settings
 *   /laser-image-preparation/advanced-mode?material=slate&algo=jarvis
 * Unknown values are ignored. UTM tags are kept for the session so analytics
 * can attribute conversions to the content page that sent the visitor.
 */
export interface DeepLinkSettings {
  material?: string;
  algo?: DitheringAlgorithm;
}

export function readDeepLink(search: string = window.location.search): DeepLinkSettings {
  const q = new URLSearchParams(search);
  const material = q.get("material")?.toLowerCase();
  const algo = q.get("algo")?.toLowerCase();
  try {
    const utm: Record<string, string> = {};
    q.forEach((v, k) => { if (k.startsWith("utm_")) utm[k] = v; });
    if (Object.keys(utm).length) sessionStorage.setItem("laserhuis_utm", JSON.stringify(utm));
  } catch { /* storage unavailable */ }
  return {
    material: material && MATERIAL_PRESETS.some((p) => p.id === material) ? material : undefined,
    algo: algo && DITHERING_OPTIONS.some((d) => d.value === algo) ? (algo as DitheringAlgorithm) : undefined,
  };
}
