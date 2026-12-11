import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import usecaseWedding from "@/assets/usecase-wedding.jpg";
import usecaseSigns from "@/assets/usecase-signs.jpg";
import usecaseCuttingBoard from "@/assets/usecase-cutting-board.jpg";
import usecaseLedLamp from "@/assets/usecase-led-lamp.jpg";

const usecases = [
  {
    title: "Photo portraits",
    desc: "Wedding gifts, memorials, pet portraits",
    image: usecaseWedding,
    mode: "Auto Mode",
    featured: true,
  },
  {
    title: "Signs & plaques",
    desc: "Business signs, awards, nameplates",
    image: usecaseSigns,
    mode: "Expert Mode",
    featured: false,
  },
  {
    title: "Product personalization",
    desc: "Cutting boards, jewelry, phone cases",
    image: usecaseCuttingBoard,
    mode: "Guided Mode",
    featured: false,
  },
  {
    title: "Art & decor",
    desc: "LED Lamps, coasters, ornaments",
    image: usecaseLedLamp,
    mode: "Expert Mode",
    featured: false,
  },
];

const UseCasesSection = () => (
  <section className="py-20 bg-section-alt">
    <div className="container">
      <div className="text-center mb-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3">
          What will you make?
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Perfect for every project
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto text-sm">
          From personal gifts to professional products — see what makers create with Laserhuis every day.
        </p>
      </div>

      {/* Magazine-style grid */}
      <div className="grid lg:grid-cols-3 gap-4 max-w-5xl mx-auto">

        {/* Featured large card */}
        <div className="lg:col-span-1 lg:row-span-2 rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 transition-all group relative">
          <div className="h-full min-h-[320px] lg:min-h-0 overflow-hidden relative">
            <img
              src={usecases[0].image}
              alt={usecases[0].title}
              loading="eager"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 absolute inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-4 left-4">
              <span className="rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-primary-foreground">
                {usecases[0].mode}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">Most popular</p>
              <h3 className="text-lg font-bold text-white mb-1">{usecases[0].title}</h3>
              <p className="text-sm text-white/70">{usecases[0].desc}</p>
              <p className="text-xs text-white/50 mt-2">Made in under 10 seconds</p>
            </div>
          </div>
        </div>

        {/* Smaller cards */}
        {usecases.slice(1).map((uc) => (
          <div key={uc.title} className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 transition-all group relative">
            <div className="h-48 overflow-hidden relative">
              <img
                src={uc.image}
                alt={uc.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="rounded-full bg-card/80 backdrop-blur-sm border border-border/50 px-2.5 py-0.5 text-xs font-semibold text-foreground">
                  {uc.mode}
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-semibold text-white text-sm">{uc.title}</h3>
                <p className="text-xs text-white/70">{uc.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="text-center mt-10">
        <Link to="/laser-image-preparation/one-click"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          Start your first engraving
          <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="text-xs text-muted-foreground mt-3">Free — no signup needed</p>
      </div>
    </div>
  </section>
);

export default UseCasesSection;
