import { Clock, Wand as Wand2, Target, Layers, TrendingUp } from "lucide-react";

const benefits = [
  {
    icon: Clock,
    title: "10 seconds vs 30 minutes",
    desc: "What used to require Photoshop expertise now happens instantly with material-optimized presets.",
    stat: "10s",
    statLabel: "avg. processing",
  },
  {
    icon: Wand2,
    title: "No editing skills needed",
    desc: "Our algorithms handle halftones, dithering, contrast and gamma — automatically tuned per material.",
    stat: "0",
    statLabel: "skills required",
  },
  {
    icon: Target,
    title: "Consistent quality",
    desc: "Every image gets the same professional result. No more trial-and-error burns on scrap material.",
    stat: "100%",
    statLabel: "repeatable results",
  },
  {
    icon: Layers,
    title: "Works with any laser",
    desc: "Diode, CO2, fiber — compatible with LightBurn, LaserGRBL, xTool, Glowforge and any laser software.",
    stat: "Any",
    statLabel: "laser machine",
  },
];

const ComparisonSection = () => (
  <section className="py-20 bg-section-alt relative overflow-hidden">
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

    {/* Decorative background glow */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/3 blur-3xl pointer-events-none" />

    <div className="container relative">
      <div className="text-center mb-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3">
          Why Laserhuis
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
          Why makers use Laserhuis
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Stop wasting time and material on bad image prep. Get professional results every single time.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
        {benefits.map((b) => (
          <div key={b.title}
            className="rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition-all duration-200 group hover:shadow-lg">
            <div className="flex items-start justify-between mb-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <b.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold text-primary">{b.stat}</p>
                <p className="text-xs text-muted-foreground">{b.statLabel}</p>
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-2 text-sm">{b.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{b.desc}</p>
          </div>
        ))}
      </div>

      {/* Bottom trust strip */}
      <div className="mt-12 rounded-xl border border-primary/20 bg-primary/5 p-5 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-5 w-5 text-primary shrink-0" />
            <p className="text-sm text-foreground font-medium">
              Join 10,000+ makers who already save hours of prep time every week
            </p>
          </div>
          <a href="/laser-image-preparation/one-click"
            className="shrink-0 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity whitespace-nowrap">
            Try it free
          </a>
        </div>
      </div>
    </div>

    <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
  </section>
);

export default ComparisonSection;
