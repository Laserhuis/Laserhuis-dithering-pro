import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "What is Laserhuis?",
    a: "Laserhuis is a free browser-based tool that prepares images for laser engraving. Upload any photo, choose your material, and download a laser-optimized file. It handles dithering, contrast, sharpness and gamma automatically.",
  },
  {
    q: "How many images can I process for free?",
    a: "Guests get 1 free image process per day, while registered users get 3 per day. No credit card required. The counter resets at midnight.",
  },
  {
    q: "What dithering algorithms are available?",
    a: "Laserhuis includes 20+ algorithms: Floyd-Steinberg, Atkinson, Jarvis, Stucki, Sierra, Burkes, Riemersma (Hilbert curve), Blue Noise, Bayer ordered (2×2 through 16×16), halftone dots, halftone lines, crosshatch, spiral, and Voronoi stipple.",
  },
  {
    q: "Which image formats are supported?",
    a: "Upload JPG, PNG, WebP, BMP, or SVG files. There is no file size or resolution limit. Output is available as PNG, BMP, or SVG vector.",
  },
  {
    q: "Does it work with my laser?",
    a: "Yes. Laserhuis works with every laser engraver — diode, CO2, and fiber. Output is compatible with LightBurn, LaserGRBL, xTool Creative Space, Glowforge, and any software that accepts image files.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Everything runs in your browser. No downloads, no plugins, no account creation. Works on Windows, Mac, Linux, and Chromebooks.",
  },
  {
    q: "What is the difference between Auto, Guided, and Expert mode?",
    a: "Auto applies AI-optimized settings for your chosen material instantly. Guided adds adjustable sliders for fine-tuning. Expert gives you full control over every parameter including curves, morphology, SVG export, and 3D illusion effects.",
  },
  {
    q: "Can I export as SVG?",
    a: "Yes. Expert mode supports SVG export in three modes: contour trace, stipple dots, and horizontal lines. SVG files can be used for laser cutting and engraving paths.",
  },
  {
    q: "What materials are supported?",
    a: "Laserhuis includes presets for 22 materials: various woods (plywood, hardwood, MDF, bamboo, balsa, walnut, cherry), stone (slate, marble, tile), metal (anodized aluminum, stainless steel, brass), glass, acrylic, leather, denim, canvas, cork, paper, and rubber.",
  },
  {
    q: "How does the 3D illusion generator work?",
    a: "The 3D generator creates emboss, lithophane, or relief effects from flat images. It simulates depth using directional lighting and normal mapping, producing grayscale images that appear three-dimensional when laser engraved.",
  },
];

const FAQSection = ({ limit }: { limit?: number }) => {
  const items = limit ? faqs.slice(0, limit) : faqs;

  return (
    <section className="py-16 bg-section-alt">
      <div className="container max-w-3xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Frequently asked questions
          </h2>
        </div>

        <Accordion type="single" collapsible className="space-y-2">
          {items.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}
              className="rounded-lg border border-border bg-card px-4">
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
    </section>
  );
};

export default FAQSection;
