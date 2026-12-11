import Layout from "@/components/Layout";
import WorkflowsSection from "@/components/WorkflowsSection";
import StatsBar from "@/components/StatsBar";

const LaserImagePreparation = () => (
  <Layout>
    <section className="py-16 section-pattern">
      <div className="container text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">
          Laser Image Preparation
        </p>
        <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
          Transform Any Image Into a Laser-Ready Masterpiece
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Whether you want instant results or pixel-perfect control - we've got you covered.
        </p>
      </div>
    </section>
    <WorkflowsSection />
    <StatsBar />

    <section className="py-16">
      <div className="container max-w-4xl">
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { q: "Do I need to install anything?", a: "Nope! Laserhuis runs 100% in your browser. No downloads, no plugins, no account required for basic features." },
            { q: "What file formats are supported?", a: "Upload JPG, PNG, or WEBP images up to 50MB. Output is always a high-quality PNG optimized for your laser." },
            { q: "Which lasers are compatible?", a: "All of them. Diode, CO2, fiber — Laserhuis works with any laser and any software including LightBurn, LaserGRBL, and xTool." },
            { q: "How many images can I process?", a: "Guests get 1 image per day, while registered users get 3 free images daily. Subscribers get unlimited processing with batch mode for high-volume work." },
          ].map((item) => (
            <div key={item.q} className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
              <p className="text-sm text-muted-foreground">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </Layout>
);

export default LaserImagePreparation;
