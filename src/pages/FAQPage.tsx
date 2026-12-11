import Layout from "@/components/Layout";
import FAQSection from "@/components/FAQSection";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const categories = ["All", "Getting Started", "Modes & Tools", "Technical", "Pricing", "Account", "Troubleshooting"];

const allFaqs = [
  { cat: "Getting Started", q: "What is Laserhuis?", a: "Laserhuis is a browser-based tool that automatically optimizes photos and graphics for laser engraving. The AI-powered image processing accomplishes in seconds what used to take 20+ minutes in Photoshop." },
  { cat: "Getting Started", q: "Do I need to install anything?", a: "No. Laserhuis runs 100% in your browser. No downloads, no plugins, no account required for basic features." },
  { cat: "Getting Started", q: "Which browsers are supported?", a: "Laserhuis works in all modern browsers including Chrome, Firefox, Safari, and Edge. We recommend Chrome for the best performance." },
  { cat: "Getting Started", q: "Do I need an account?", a: "No account is needed to try Laserhuis (1 free image per day). To unlock 3 free images daily and save your settings, simply register for a free account." },
  { cat: "Getting Started", q: "Which laser software is compatible?", a: "Laserhuis works with all laser software including LightBurn, LaserGRBL, xTool Creative Space, Glowforge, and any program that accepts image files." },
  { cat: "Modes & Tools", q: "What's the difference between Auto, Guided, and Expert mode?", a: "Auto gives instant results with zero settings. Guided adds simple sliders for fine-tuning. Expert provides full control with 100+ filters and workflow saving." },
  { cat: "Modes & Tools", q: "Which mode should I choose?", a: "Start with Auto for quick results. Use Guided when you want a bit more control. Expert is for power users who want full creative freedom." },
  { cat: "Modes & Tools", q: "What is the Toolset?", a: "The Toolset is a collection of standalone image processing tools including AI upscaling, background removal, dithering, halftone, and more." },
  { cat: "Technical", q: "What image formats are supported?", a: "Upload JPG, PNG, SVG, BMP, or WebP images. There's no file size or resolution limit. Output is always optimized PNG." },
  { cat: "Technical", q: "What is dithering?", a: "Dithering converts grayscale images into black and white dot patterns that lasers can engrave. Laserhuis offers 13 algorithms optimized for different materials." },
  { cat: "Technical", q: "What DPI should I use?", a: "We recommend 300-500 DPI for most projects. Laserhuis handles image preparation, and your laser software controls the DPI setting." },
  { cat: "Pricing", q: "Is Laserhuis free to use?", a: "Yes! Guests can process 1 image per day. Registered users get 3 free images daily. Subscriptions start at €7.00/month for unlimited usage." },
  { cat: "Pricing", q: "Can I cancel anytime?", a: "Yes. All subscriptions can be cancelled at any time with no contracts or cancellation fees." },
  { cat: "Pricing", q: "I have the Dithering Pro Windows App - do I need a separate online subscription?", a: "No! Your Dithering Pro Windows license automatically includes full Online access for free. Simply login to the website using the same email address you used for your Windows license, and your account will be instantly active." },
  { cat: "Account", q: "How do I manage my subscription?", a: "Log in to your account dashboard to view, change, or cancel your subscription at any time." },
  { cat: "Troubleshooting", q: "My engravings look blurry - can Laserhuis help?", a: "Blurry engravings are usually caused by poor image preparation. Laserhuis automatically optimizes contrast, sharpness, and dithering for your material." },
  { cat: "Troubleshooting", q: "Images aren't loading in the editor", a: "Try clearing your browser cache or switching to Chrome. If the issue persists, contact our support team." },
];

const FAQPage = () => {
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");

  const filtered = allFaqs.filter((f) => {
    const matchesCat = activeCat === "All" || f.cat === activeCat;
    const matchesSearch = f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const groupedCats = [...new Set(filtered.map((f) => f.cat))];

  return (
    <Layout>
      <section className="py-16 section-pattern">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">FAQ</p>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-8">Frequently Asked Questions</h1>

          <div className="max-w-md mx-auto mb-6">
            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                  activeCat === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container max-w-3xl">
          {groupedCats.map((cat) => (
            <div key={cat} className="mb-10">
              <h2 className="text-lg font-bold text-foreground mb-4">{cat}</h2>
              <Accordion type="single" collapsible className="space-y-3">
                {filtered
                  .filter((f) => f.cat === cat)
                  .map((faq, i) => (
                    <AccordionItem
                      key={i}
                      value={`${cat}-${i}`}
                      className="rounded-lg border border-border bg-card px-4"
                    >
                      <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
              </Accordion>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground">No questions match your search.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default FAQPage;
