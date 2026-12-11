import { ArrowRight, Zap, Image, Layers, Star, Monitor, CircleCheck as CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import heroEngraved from "@/assets/hero-engraved.jpg";
import heroOriginal from "@/assets/hero-original.jpg";

const HeroSection = () => (
  <section className="hero-glow py-16 md:py-24 overflow-hidden">
    <div className="container">
      <div className="grid lg:grid-cols-2 gap-12 items-center">

        {/* Left: text + CTAs */}
        <div className="animate-fade-in-up">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 text-xs font-medium text-primary">
              <Zap className="h-3.5 w-3.5" />
              Try for free: 1 image per day for guests. Register for 3/day.
            </div>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/20 px-4 py-1.5 text-xs font-medium text-blue-500 animate-pulse">
              <Monitor className="h-3.5 w-3.5" />
              Windows App User? Login for Free Online Access
            </Link>
          </div>

          <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold text-foreground leading-[1.1] mb-5">
            Turn any photo into a<br />
            <span className="text-gradient">perfect laser engraving</span><br />
            in 10 seconds
          </h1>

          <p className="text-lg text-muted-foreground mb-6 max-w-lg leading-relaxed">
            20+ dithering algorithms, material presets, SVG export, and 3D effects — all running directly in your browser. No downloads, no accounts, just results.
          </p>

          {/* Social proof */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">Trusted by <strong className="text-foreground">10,000+ makers</strong> worldwide</span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
            <Link to="/laser-image-preparation/one-click"
              className="inline-flex items-center gap-2 rounded-lg px-7 py-3.5 text-base font-semibold text-primary-foreground transition-all duration-200 hero-cta-btn">
              Start Processing Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/toolset"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3.5 text-base font-medium text-foreground hover:bg-muted transition-colors">
              Browse 70+ Tools
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {["No signup required", "Works in browser", "Supports LightBurn & LaserGRBL"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-primary" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Right: before/after visual */}
        <div className="relative animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl hero-image-glow">
            <div className="grid grid-cols-2">
              <div className="relative">
                <img src={heroOriginal} alt="Original photo" className="w-full h-72 md:h-96 object-cover" />
                <div className="absolute bottom-3 left-3 rounded-full bg-black/70 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-white">
                  Original
                </div>
              </div>
              <div className="relative">
                <img src={heroEngraved} alt="Laser-ready engraving" className="w-full h-72 md:h-96 object-cover" />
                <div className="absolute bottom-3 right-3 rounded-full bg-primary/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Laser-ready
                </div>
              </div>
            </div>
            {/* Divider line */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-0.5 w-0.5 bg-white/40 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/90 border-2 border-primary flex items-center justify-center shadow-lg pointer-events-none">
              <ArrowRight className="h-3 w-3 text-primary -rotate-180" />
            </div>

            {/* Processing badge */}
            <div className="absolute top-4 right-4 rounded-xl bg-card/90 backdrop-blur-sm border border-border px-3 py-2 shadow-lg">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-semibold text-foreground">Processed in ~8s</span>
              </div>
            </div>
          </div>

          {/* Floating stat cards */}
          <div className="absolute -bottom-4 -left-4 rounded-xl bg-card border border-border px-4 py-3 shadow-xl hidden lg:block">
            <p className="text-2xl font-extrabold text-foreground">20+</p>
            <p className="text-xs text-muted-foreground">Dither algorithms</p>
          </div>
          <div className="absolute -top-4 -right-4 rounded-xl bg-card border border-border px-4 py-3 shadow-xl hidden lg:block">
            <p className="text-2xl font-extrabold text-primary">Free</p>
            <p className="text-xs text-muted-foreground">1-3 images/day</p>
          </div>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid sm:grid-cols-3 gap-4 mt-16">
        {[
          { icon: Zap, title: "Instant Processing", desc: "Upload → pick material → download. Under 10 seconds." },
          { icon: Image, title: "20+ Dither Modes", desc: "Floyd-Steinberg, Atkinson, halftone, blue noise, and more." },
          { icon: Layers, title: "Advanced Toolset", desc: "SVG vectors, 3D emboss, line art, 70+ specialized tools." },
        ].map(f => (
          <div key={f.title} className="rounded-xl border border-border bg-card p-5 flex items-start gap-4 hover:border-primary/40 transition-colors">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <f.icon className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HeroSection;
