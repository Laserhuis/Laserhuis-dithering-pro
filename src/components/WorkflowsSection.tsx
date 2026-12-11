import { Link } from "react-router-dom";
import { ArrowRight, Zap, SlidersHorizontal, Settings } from "lucide-react";

const workflows = [
  {
    title: "Auto",
    desc: "Select your material, AI handles the rest. Perfect for quick jobs.",
    bestFor: "Quick gifts, product photos, beginners",
    features: ["AI-optimized for 20+ materials", "Under 10 seconds", "Zero configuration"],
    icon: Zap,
    time: "~10s",
    path: "/laser-image-preparation/one-click",
    recommended: true,
    accentClass: "border-primary/60 bg-primary/5 ring-2 ring-primary/20",
  },
  {
    title: "Guided",
    desc: "Fine-tune brightness, contrast and dithering with live preview sliders.",
    bestFor: "Hobbyists who want some control",
    features: ["Material presets + adjustments", "Before/after comparison", "Quick & intuitive"],
    icon: SlidersHorizontal,
    time: "~1 min",
    path: "/laser-image-preparation/easy-mode",
    recommended: false,
    accentClass: "border-border",
  },
  {
    title: "Expert",
    desc: "Full editor with 20+ algorithms, histogram, curves, SVG export, and 3D effects.",
    bestFor: "Professionals needing pixel-perfect results",
    features: ["20+ dithering algorithms", "SVG & 3D export", "Save custom workflows"],
    icon: Settings,
    time: "Your pace",
    path: "/laser-image-preparation/advanced-mode",
    recommended: false,
    accentClass: "border-border",
  },
];

const WorkflowsSection = () => (
  <section className="py-16 relative">
    <div className="container">
      <div className="text-center mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3">
          Three ways to work
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Choose your workflow
        </h2>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          From instant results to pixel-level control — pick what fits your project and skill level.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
        {workflows.map((w) => (
          <Link key={w.title} to={w.path}
            className={`group rounded-xl border bg-card p-6 hover:shadow-lg transition-all duration-200 flex flex-col relative ${w.accentClass}`}>

            {w.recommended && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-lg">
                  Recommended
                </span>
              </div>
            )}

            <div className="flex items-center gap-3 mb-4 mt-1">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${w.recommended ? "bg-primary/20" : "bg-primary/10"}`}>
                <w.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{w.title}</h3>
                <span className="text-xs text-muted-foreground">{w.time}</span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-3">{w.desc}</p>

            <div className="rounded-lg bg-muted/50 px-3 py-2 mb-4">
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Best for: </span>
                {w.bestFor}
              </p>
            </div>

            <ul className="space-y-1.5 mb-5 flex-1">
              {w.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-secondary-foreground">
                  <div className="h-1 w-1 rounded-full bg-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <div className={`flex items-center gap-1 text-sm font-semibold group-hover:gap-2 transition-all ${w.recommended ? "text-primary" : "text-primary"}`}>
              Open {w.title} <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default WorkflowsSection;
