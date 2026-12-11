import { Link } from "react-router-dom";
import { TOOL_CATALOG, TOOL_INDEX } from "@/seo/catalog.js";

/** Explanatory text + related tools under every tool page (helps users and SEO). */
const ToolAbout = ({ toolId }: { toolId: string }) => {
  const tool = TOOL_INDEX[toolId];
  if (!tool) return null;
  const related = TOOL_CATALOG.find((c) => c.category === tool.category)?.items.filter((t) => t.id !== toolId).slice(0, 6) ?? [];
  return (
    <section className="mt-12 border-t border-border pt-8 grid md:grid-cols-[1fr_260px] gap-8">
      <div>
        <h2 className="text-lg font-bold text-foreground mb-2">About {tool.name}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">{tool.about}</p>
        <p className="text-sm text-muted-foreground mb-4">
          <span className="font-semibold text-foreground">Best for:</span> {tool.bestFor}.
        </p>
        <h3 className="text-sm font-semibold text-foreground mb-2">How to use</h3>
        <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
          <li>Upload a JPG, PNG, WebP, BMP or SVG image.</li>
          <li>Adjust the settings; the preview updates live. Smart defaults are applied automatically.</li>
          <li>Set the output size in px, mm or inch and the DPI of your laser.</li>
          <li>Download and import into LightBurn, LaserGRBL, xTool Creative Space or Glowforge.</li>
        </ol>
      </div>
      {related.length > 0 && (
        <aside>
          <h3 className="text-sm font-semibold text-foreground mb-2">Related {tool.category} tools</h3>
          <ul className="space-y-1.5">
            {related.map((t) => (
              <li key={t.id}>
                <Link to={`/toolset/${t.id}`} className="text-sm text-primary hover:opacity-80">{t.name}</Link>
              </li>
            ))}
          </ul>
          <Link to="/toolset" className="inline-block mt-4 text-xs text-muted-foreground hover:text-foreground">All tools →</Link>
        </aside>
      )}
    </section>
  );
};

export default ToolAbout;
