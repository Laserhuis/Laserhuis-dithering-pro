import Layout from "@/components/Layout";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface WorkflowDetailProps {
  mode: "one-click" | "easy-mode" | "advanced-mode";
}

const modeData = {
  "one-click": {
    title: "Auto Mode",
    subtitle: "Upload, pick material, done",
    description: "The fastest way to prepare any image for laser engraving. Our AI automatically optimizes everything for your chosen material.",
    features: [
      "Upload any image — JPG, PNG, WebP, SVG, BMP",
      "Choose from 10+ material presets",
      "AI-powered contrast, brightness & dithering",
      "Instant results in under 10 seconds",
      "Export as PNG or LightBurn .lbrn2 file",
      "Perfect for beginners and quick jobs",
    ],
    steps: [
      { num: "1", title: "Upload", desc: "Drag & drop or click to upload your image" },
      { num: "2", title: "Select Material", desc: "Choose your target material from 10+ presets" },
      { num: "3", title: "Download", desc: "Get your laser-ready file instantly" },
    ],
  },
  "easy-mode": {
    title: "Guided Mode",
    subtitle: "More control, still simple",
    description: "Crop, adjust, and fine-tune your image with simple sliders before exporting. Perfect balance of control and simplicity.",
    features: [
      "Visual crop & rotate tools",
      "Simple brightness & contrast sliders",
      "Live before/after preview",
      "10+ material presets",
      "Fine-tune the result before export",
      "Takes about 1 minute per image",
    ],
    steps: [
      { num: "1", title: "Upload & Crop", desc: "Upload your image and crop to the desired area" },
      { num: "2", title: "Adjust Settings", desc: "Fine-tune brightness, contrast, and sharpness" },
      { num: "3", title: "Preview & Export", desc: "Compare before/after and download the result" },
    ],
  },
  "advanced-mode": {
    title: "Expert Mode",
    subtitle: "Full creative control",
    description: "The complete image editor with 100+ professional filters, workflow saving, and unlimited undo/redo. For power users who want total control.",
    features: [
      "100+ professional filters and effects",
      "Save & load custom workflows",
      "Unlimited undo/redo history",
      "20+ dithering algorithms",
      "Curves, levels, and histogram tools",
      "Batch processing for subscribers",
    ],
    steps: [
      { num: "1", title: "Upload", desc: "Load your image into the full editor" },
      { num: "2", title: "Edit & Process", desc: "Apply filters, adjust curves, choose dithering" },
      { num: "3", title: "Export", desc: "Save as PNG or LightBurn project file" },
    ],
  },
};

const WorkflowDetail = ({ mode }: WorkflowDetailProps) => {
  const data = modeData[mode];

  return (
    <Layout>
      <section className="py-16 section-pattern">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">
            Workflow
          </p>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{data.title}</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">{data.description}</p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground text-center mb-10">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {data.steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                  {step.num}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-section-alt">
        <div className="container max-w-3xl">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">Features</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {data.features.map((f) => (
              <div key={f} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <Check className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <span className="text-sm text-secondary-foreground">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 text-center">
        <Link
          to="/laser-image-preparation"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Try {data.title} Now <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </Layout>
  );
};

export default WorkflowDetail;
