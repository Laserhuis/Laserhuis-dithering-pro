import { Star } from "lucide-react";

const testimonials = [
  { text: "Processing time went from 20 minutes per image to seconds. My Etsy shop productivity doubled.", name: "Workshop owner" },
  { text: "The dithering quality is incredible — my customers keep asking how I get such detailed engravings.", name: "Custom gifts maker" },
  { text: "I tried every free tool out there. Laserhuis is the only one that actually understands laser engraving.", name: "Hobbyist engraver" },
  { text: "The material presets are spot on. I just pick plywood or slate and the output is always perfect.", name: "Sign shop owner" },
  { text: "Advanced mode gives me more control than Photoshop ever did, and it's purpose-built for laser.", name: "Professional maker" },
  { text: "I run 50+ images a day through this. The batch workflow saves me hours every week.", name: "Production shop" },
];

const TestimonialsSection = () => (
  <section className="py-16 section-pattern">
    <div className="container">
      <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-8">
        What makers are saying
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
        {testimonials.map((t, i) => (
          <blockquote key={i} className="rounded-xl border border-border bg-card p-5">
            <div className="flex gap-0.5 text-warning mb-2">
              {[...Array(5)].map((_, j) => (
                <Star key={j} className="h-3 w-3 fill-current" />
              ))}
            </div>
            <p className="text-sm text-secondary-foreground leading-relaxed mb-3">"{t.text}"</p>
            <p className="text-xs text-muted-foreground">— {t.name}</p>
          </blockquote>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
