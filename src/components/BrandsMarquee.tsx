const brands = [
  "LightBurn", "xTool", "Glowforge", "Atomstack", "LaserGRBL",
  "Ortur", "Cloudray", "Trotec", "Epilog", "Thunder Laser",
  "Raycus", "Sculpfun", "JPT", "NEJE", "LaserPecker",
];

const BrandsMarquee = () => (
  <section className="py-10 border-y border-border overflow-hidden bg-stats-bg relative">
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

    <div className="container mb-5">
      <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
        Works seamlessly with your laser software
      </p>
    </div>

    <div className="relative">
      {/* Left fade */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-stats-bg to-transparent z-10 pointer-events-none" />
      {/* Right fade */}
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-stats-bg to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee gap-10 whitespace-nowrap">
        {[...brands, ...brands].map((brand, i) => (
          <span key={i}
            className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/60 px-4 py-1.5 text-sm font-semibold text-muted-foreground/60 hover:text-muted-foreground hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-default">
            {brand}
          </span>
        ))}
      </div>
    </div>

    <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
  </section>
);

export default BrandsMarquee;
