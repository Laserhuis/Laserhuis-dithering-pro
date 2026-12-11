import { useState } from "react";
import Layout from "@/components/Layout";
import { Link } from "react-router-dom";
import { BookOpen, FileSliders as Sliders, Zap, Layers, Box, FileCode, ScanLine, Crop, Type, ArrowRight, ChevronRight } from "lucide-react";

const sections = [
  {
    title: "Getting Started",
    icon: Zap,
    tryPath: "/laser-image-preparation/one-click",
    tryLabel: "Try Auto Mode",
    content: [
      { heading: "Auto Mode", text: "Upload your image, select a material preset, and download. The system automatically applies optimal settings for your chosen material including brightness, contrast, dithering, and gamma correction. Best for beginners." },
      { heading: "Guided Mode", text: "Upload and use simple sliders to fine-tune the result. Smart Analysis automatically detects image properties (portrait, high/low contrast, busy scenes) and pre-sets optimal values. You can then adjust each parameter manually." },
      { heading: "Expert Mode", text: "Full creative control with 20+ dithering algorithms, tone curves, SVG export, 3D effects, morphological operations, and workflow save/load. Designed for professionals who need pixel-perfect results." },
    ],
  },
  {
    title: "Adjustment Sliders",
    icon: Sliders,
    tryPath: "/laser-image-preparation/easy-mode",
    tryLabel: "Try Guided Mode",
    content: [
      { heading: "Brightness (-100 to +100)", text: "Controls overall image lightness. Increase for light-colored materials that absorb less laser energy (e.g. birch plywood). Decrease for dark materials (e.g. slate, anodized aluminum) where you want deeper contrast." },
      { heading: "Contrast (-100 to +100)", text: "Increases the difference between light and dark areas. Higher contrast makes details pop on wood and acrylic. Values of 15-30 work well for most laser engravings. Too high can lose subtle gradients." },
      { heading: "Gamma (0.1 to 3.0)", text: "Non-linear brightness curve that targets midtones. Values below 1.0 brighten shadows without blowing highlights — great for dark photos. Values above 1.0 darken midtones for high-key images. Default 1.0 is neutral." },
      { heading: "Sharpness (0 to 100)", text: "Enhances edge detail using convolution. Values of 30-60 add crispness for laser work. Too high (80+) creates visible halos around edges. Apply before dithering for best results." },
      { heading: "Threshold (0 to 255)", text: "The brightness cutoff for black vs. white in dithered output. Lower values produce more black (heavier engraving). Higher values produce more white (lighter engraving). 128 is the neutral midpoint." },
      { heading: "Blur (0 to 10)", text: "Gaussian blur softens noise and fine detail. Apply 1-3px before dithering to reduce speckle in noisy photos. Higher values smooth out gradients for cleaner halftone patterns." },
    ],
  },
  {
    title: "Dithering Explained",
    icon: ScanLine,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try Expert Mode",
    content: [
      { heading: "What is Dithering?", text: "Laser engravers typically work in binary — the laser is either on or off at each point. Dithering converts grayscale images into patterns of black and white dots that simulate shades of gray when viewed from a distance." },
      { heading: "Floyd-Steinberg", text: "The gold standard for photographic laser engraving. Distributes quantization error to neighboring pixels, creating smooth, organic-looking gradients. Works best with Dither Strength at 40-70% for portraits." },
      { heading: "Atkinson", text: "Preserves more highlights than Floyd-Steinberg — only diffuses 75% of error. Excellent for portraits on wood where you want clean skin tones and visible hair detail." },
      { heading: "Jarvis-Judice-Ninke", text: "Distributes error across a wider area (12 pixels vs. 4). Produces the smoothest gradients of all error-diffusion methods. Slightly slower but worth it for detailed engravings." },
      { heading: "Halftone (Dots & Lines)", text: "Amplitude-modulated (AM) screening using regular dot/line patterns. Dot Size controls the cell size; Angle prevents moiré patterns. Classic newspaper print look, very predictable results." },
      { heading: "Ordered (Bayer)", text: "Uses fixed threshold matrices (2×2 to 16×16) for a structured, repeating pattern. Fast and consistent — good for batch processing. Larger matrices = smoother gradients." },
      { heading: "Dither Strength (%)", text: "Controls how much error is distributed. 100% = full dithering. Lower values (30-60%) produce softer, less aggressive dithering — critical for portraits to avoid a harsh, spotty appearance." },
      { heading: "Blue Noise", text: "Randomized dithering with a noise spectrum that avoids visible patterns. Creates a film-grain-like texture that's very natural-looking. No dot grid artifacts." },
    ],
  },
  {
    title: "Unsharp Mask (USM)",
    icon: Layers,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try in Expert Mode",
    content: [
      { heading: "How USM Works", text: "Unsharp Mask is a professional sharpening technique: it creates a blurred copy of the image, subtracts it from the original, and amplifies the difference. This enhances edges without affecting flat areas." },
      { heading: "USM Radius (0-10px)", text: "Controls the blur radius for the mask. Small values (0.5-2) sharpen fine detail. Larger values (3-8) create a 'clarity' effect that enhances local contrast across bigger features." },
      { heading: "USM Amount (0-300%)", text: "The amplification factor. 100% = moderate sharpening. 150-200% is typical for laser preparation. Above 250% may create visible halos." },
      { heading: "When to Use", text: "Apply USM when your source image is slightly soft or you need edges to be razor-sharp for line engraving. Always apply before dithering, not after." },
    ],
  },
  {
    title: "Tone Curves & Dynamic Range",
    icon: Sliders,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try in Expert Mode",
    content: [
      { heading: "Shadow Curve (-100 to +100)", text: "Lifts (positive) or crushes (negative) shadow detail. Positive values reveal hidden detail in dark areas — useful for underexposed photos being engraved on light wood." },
      { heading: "Midtone Curve (-100 to +100)", text: "Brightens or darkens the middle tonal range. Similar to gamma but applied more gradually. Fine-tune the overall 'mood' of the engraving." },
      { heading: "Highlight Curve (-100 to +100)", text: "Controls bright areas. Negative values recover blown-out highlights. Positive makes whites even brighter — useful on dark materials." },
      { heading: "Midtone Balance (-50 to +50)", text: "Shifts the center point of the tonal range. Positive pushes more tones into highlights, negative pushes into shadows. Subtle control for fine-tuning." },
      { heading: "Highlight Protection (0-100)", text: "Prevents the brightest areas from clipping to pure white. Higher values preserve more detail in bright spots — critical for portraits where skin highlights matter." },
      { heading: "Shadow Detail (0-100)", text: "Lifts deep shadows to reveal hidden content. Essential for dark photos where important detail sits in the shadows. Apply before dithering." },
    ],
  },
  {
    title: "SVG & Vector Art Tools",
    icon: FileCode,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try SVG Tools",
    content: [
      { heading: "Spiral Art", text: "Converts your image to a single continuous spiral where line thickness represents brightness. 'Rings' controls detail (60-120 is typical). Min/Max Width set the stroke range — keep Min above 0.1mm for laser visibility." },
      { heading: "Parallel Lines Art", text: "Variable-thickness parallel lines form the image. Spacing controls line density; Angle rotates the pattern. Perfect for large-format laser cutting in wood or acrylic." },
      { heading: "Dot Grid Art", text: "Creates a grid of variable-size dots — darker areas get bigger dots. Adjust Spacing and dot size range. Produces beautiful results on anodized aluminum." },
      { heading: "Concentric Rings", text: "Circular rings radiating from center with variable stroke width. Artistic effect great for portraits. Works well as laser-cut pieces." },
      { heading: "SVG Contour Trace", text: "Extracts edges and converts to vector contour paths. Output is a true vector SVG for cutting, not engraving. Best with high-contrast source images." },
    ],
  },
  {
    title: "3D Effects",
    icon: Box,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try 3D Effects",
    content: [
      { heading: "Lithophane", text: "Creates a depth map where brighter areas are raised and darker areas are recessed. When backlit (or laser-engraved at varying power), it creates a beautiful 3D photograph effect." },
      { heading: "Emboss", text: "Simulates a raised surface with directional lighting. Creates the illusion of stamped or pressed material. Great for decorative engravings on wood panels." },
      { heading: "Relief", text: "Combines the original photo with emboss for a carved relief appearance. The Depth slider controls how dramatic the 3D illusion is (20-50 is subtle, 50-80 is dramatic)." },
    ],
  },
  {
    title: "Size, DPI & Export",
    icon: Crop,
    tryPath: "/laser-image-preparation/advanced-mode",
    tryLabel: "Try Export Options",
    content: [
      { heading: "Output Size", text: "Set exact physical dimensions for your engraving. Switch between px, mm, and inch. Lock aspect ratio to prevent distortion. The app resamples the image to match your target size." },
      { heading: "DPI (Dots Per Inch)", text: "Controls how many pixels per inch are embedded in the export. For laser engraving: 254 DPI for Epilog, 300-500 DPI for detail work, 1000+ for galvo lasers. Higher DPI = smaller physical size for same pixel count." },
      { heading: "PNG Export", text: "Exports with embedded pHYs chunk containing exact DPI metadata. LightBurn, LaserGRBL, and RDWorks will import at the correct physical size automatically." },
      { heading: "SVG Export", text: "Includes physical width/height in millimeters in the SVG header. Compatible with LightBurn, Inkscape, and Adobe Illustrator for precise sizing." },
      { heading: "BMP Export", text: "Available in Expert mode. Some older laser controllers prefer BMP format. Exported with correct DPI headers." },
    ],
  },
  {
    title: "Text Overlay",
    icon: Type,
    tryPath: "/laser-image-preparation/easy-mode",
    tryLabel: "Try Text Overlay",
    content: [
      { heading: "Adding Text", text: "Click 'Add Text' to place a text layer on your image. Click and drag the text to position it. Choose from 14 Google Fonts including serif, sans-serif, and display typefaces." },
      { heading: "Font Settings", text: "Adjust font size (8-200px), toggle bold, choose black or white color. The text is baked into the final export at full resolution with a subtle stroke for readability." },
      { heading: "Drag to Position", text: "Click and hold on any text label in the preview to drag it to the exact position you need. The position is stored as a percentage so it scales correctly at any output size." },
    ],
  },
];

const TutorialPage = () => {
  const [activeSection, setActiveSection] = useState(0);
  const section = sections[activeSection];

  return (
    <Layout>
      {/* Header */}
      <section className="py-10 section-pattern border-b border-border">
        <div className="container max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 text-xs font-medium text-primary mb-4">
            <BookOpen className="h-3.5 w-3.5" />
            Complete Guide
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Tutorial & Guide</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm leading-relaxed">
            Learn how to use every feature of Laserhuis for perfect laser engraving results.
            Covers all modes, sliders, dithering algorithms, and export options.
          </p>
        </div>
      </section>

      <section className="py-8">
        <div className="container max-w-5xl">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Sidebar nav */}
            <aside className="lg:w-56 shrink-0">
              <nav className="sticky top-20 space-y-1">
                {sections.map((s, i) => (
                  <button key={i} onClick={() => setActiveSection(i)}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-left transition-all ${
                      activeSection === i
                        ? "bg-primary/10 border border-primary/30 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}>
                    <s.icon className="h-4 w-4 shrink-0" />
                    <span className="leading-tight">{s.title}</span>
                    {activeSection === i && <ChevronRight className="h-3 w-3 ml-auto shrink-0" />}
                  </button>
                ))}
              </nav>
            </aside>

            {/* Content panel */}
            <div className="flex-1 min-w-0">
              {/* Section header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <section.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{section.title}</h2>
                    <p className="text-xs text-muted-foreground">{section.content.length} topics</p>
                  </div>
                </div>
                <Link to={section.tryPath}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                  {section.tryLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {/* Content cards */}
              <div className="space-y-3">
                {section.content.map((item, ii) => (
                  <div key={ii} className="rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors">
                    <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                        {ii + 1}
                      </span>
                      {item.heading}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed pl-7">{item.text}</p>
                  </div>
                ))}
              </div>

              {/* Mobile try it CTA */}
              <div className="mt-6 sm:hidden">
                <Link to={section.tryPath}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                  {section.tryLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Section navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
                <button onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                  disabled={activeSection === 0}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                  <ChevronRight className="h-4 w-4 rotate-180" />
                  Previous
                </button>
                <span className="text-xs text-muted-foreground">{activeSection + 1} / {sections.length}</span>
                <button onClick={() => setActiveSection(Math.min(sections.length - 1, activeSection + 1))}
                  disabled={activeSection === sections.length - 1}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-12 rounded-xl border border-primary/20 bg-primary/5 p-6 text-center">
            <h3 className="text-lg font-bold text-foreground mb-2">Ready to start engraving?</h3>
            <p className="text-sm text-muted-foreground mb-5">Choose your preferred workflow and start processing images for free — no signup needed.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/laser-image-preparation/one-click" className="flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Auto — 10 seconds <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/laser-image-preparation/easy-mode" className="flex items-center gap-1.5 rounded-lg bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-muted transition-colors">
                Guided Mode <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/laser-image-preparation/advanced-mode" className="flex items-center gap-1.5 rounded-lg bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-muted transition-colors">
                Expert Mode <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TutorialPage;
