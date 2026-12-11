// SEO metadata for every route. Used at runtime (src/components/Seo.tsx) and at
// build time (scripts/prerender.mjs) so crawlers and link previews get the right
// title, description, canonical URL, structured data and some static content
// for each page without running JavaScript.
import { TOOL_CATALOG, TOOL_INDEX } from "./catalog.js";
import { ALL_FAQS } from "./faq.js";

export const SITE_URL = "https://dithering.laserhuis.com";
export const SITE_NAME = "LaserHuis Pro";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

const TOOL_COUNT = TOOL_CATALOG.reduce((n, c) => n + c.items.length, 0);

const ORGANIZATION = {
  "@type": "Organization",
  "@id": "https://laserhuis.com/#organization",
  name: "LaserHuis",
  url: "https://laserhuis.com",
  logo: `${SITE_URL}/favicon.ico`,
};

const WEB_APP = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${SITE_URL}/#app`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript and a modern browser",
  description:
    "Free online image preparation for laser engraving: 20+ dithering algorithms, material presets, SVG vector export and 3D depth maps. Works in your browser, nothing to install.",
  offers: [
    { "@type": "Offer", name: "Free", price: "0", priceCurrency: "EUR" },
    { "@type": "Offer", name: "Standard Monthly", price: "7.00", priceCurrency: "EUR" },
    { "@type": "Offer", name: "Standard Yearly", price: "50.00", priceCurrency: "EUR" },
    { "@type": "Offer", name: "Lifetime Pro", price: "149.00", priceCurrency: "EUR" },
  ],
  featureList: [
    "Floyd-Steinberg, Atkinson, Jarvis, Stucki, Sierra, Burkes and Riemersma dithering",
    "Blue noise, green noise and Bayer ordered dithering",
    "Halftone dots, hexagonal halftone and line screens",
    "Material presets for wood, slate, metal, glass, acrylic and leather",
    "PNG export with embedded DPI and SVG vector export",
    "Lithophane, emboss and laser power maps",
  ],
  publisher: ORGANIZATION,
};

const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  publisher: ORGANIZATION,
};

const breadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

const toolLinks = (ids) =>
  ids
    .map((id) => TOOL_INDEX[id])
    .filter(Boolean)
    .map((t) => ({ href: `/toolset/${t.id}`, label: t.name }));

/**
 * Static pages. `h1`, `intro` and `sections` are used for the prerendered HTML
 * that crawlers see before React loads.
 */
export const STATIC_ROUTES = {
  "/": {
    title: "Free Image Dithering for Laser Engraving | LaserHuis Pro",
    description: `Prepare photos for laser engraving in seconds. ${TOOL_COUNT} free online tools: Floyd-Steinberg, Atkinson & halftone dithering, material presets, SVG export. No install.`,
    h1: "Image dithering and photo preparation for laser engraving",
    intro:
      "Upload a photo, pick your material and download a laser-ready image. LaserHuis Pro runs in your browser and works with LightBurn, LaserGRBL, xTool Creative Space, Glowforge and any laser software that imports PNG or SVG.",
    priority: 1.0,
    changefreq: "weekly",
    jsonLd: [WEBSITE, WEB_APP],
    links: [
      { href: "/laser-image-preparation/one-click", label: "Auto Mode: one-click laser photo" },
      { href: "/laser-image-preparation/easy-mode", label: "Guided Mode with sliders" },
      { href: "/laser-image-preparation/advanced-mode", label: "Advanced editor" },
      { href: "/toolset", label: `All ${TOOL_COUNT} tools` },
      { href: "/tutorial", label: "Laser engraving photo tutorial" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  "/laser-image-preparation": {
    title: "Laser Image Preparation: Auto, Guided & Advanced | LaserHuis Pro",
    description:
      "Three ways to prepare photos for laser engraving: one-click Auto Mode, Guided Mode with smart sliders, or the Advanced editor with 20+ dithering algorithms.",
    h1: "Laser image preparation",
    intro: "Choose the workflow that fits you: fully automatic, guided with smart defaults, or full manual control.",
    priority: 0.9,
    changefreq: "monthly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Laser Image Preparation", "/laser-image-preparation"]])],
    links: [
      { href: "/laser-image-preparation/one-click", label: "Auto Mode" },
      { href: "/laser-image-preparation/easy-mode", label: "Guided Mode" },
      { href: "/laser-image-preparation/advanced-mode", label: "Advanced Mode" },
    ],
  },
  "/laser-image-preparation/one-click": {
    title: "One-Click Photo to Laser Engraving Converter | LaserHuis Pro",
    description:
      "Upload a photo, pick wood, slate, glass, metal or acrylic and download a laser-ready dithered PNG. Smart analysis recommends the best material. Free.",
    h1: "Auto Mode: photo to laser engraving in one click",
    intro:
      "Upload a photo, choose your material and download. The image is analysed automatically (brightness, contrast, portrait detection) and a material is recommended for the best result.",
    priority: 0.9,
    changefreq: "monthly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Laser Image Preparation", "/laser-image-preparation"], ["Auto Mode", "/laser-image-preparation/one-click"]])],
  },
  "/laser-image-preparation/easy-mode": {
    title: "Guided Laser Photo Editor with Smart Sliders | LaserHuis Pro",
    description:
      "Fine-tune brightness, contrast, gamma, threshold and dither strength with a live preview. Smart analysis sets good starting values for every photo. Free online.",
    h1: "Guided Mode: laser photo editor with smart sliders",
    intro: "Every slider explains what it does, and smart analysis applies good starting values for your photo and material.",
    priority: 0.8,
    changefreq: "monthly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Laser Image Preparation", "/laser-image-preparation"], ["Guided Mode", "/laser-image-preparation/easy-mode"]])],
  },
  "/laser-image-preparation/advanced-mode": {
    title: "Advanced Dithering Editor for Laser Engraving | LaserHuis Pro",
    description:
      "20+ dithering algorithms incl. green noise & hex halftone, dot gain compensation, curves, material preview, SVG and 3D export, undo history and saved workflows.",
    h1: "Advanced dithering editor for laser engraving",
    intro:
      "Full control over every step: tone curves, unsharp mask, noise reduction, dot gain compensation, adaptive dithering, material simulation, SVG vector export and 3D depth maps.",
    priority: 0.8,
    changefreq: "monthly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Laser Image Preparation", "/laser-image-preparation"], ["Advanced Mode", "/laser-image-preparation/advanced-mode"]])],
  },
  "/toolset": {
    title: `${TOOL_COUNT} Free Laser Engraving Image Tools | LaserHuis Pro`,
    description: `Dithering, halftone, stencil, SVG trace, lithophane, power map, background removal and more: ${TOOL_COUNT} free online image tools for laser engraving.`,
    h1: "Image toolset for laser engraving",
    intro: `${TOOL_COUNT} specialised tools for laser engraving image preparation, grouped by purpose.`,
    priority: 0.9,
    changefreq: "weekly",
    jsonLd: [
      breadcrumbs([["Home", "/"], ["Toolset", "/toolset"]]),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Laser engraving image tools",
        itemListElement: TOOL_CATALOG.flatMap((c) => c.items).map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.name,
          url: `${SITE_URL}/toolset/${t.id}`,
        })),
      },
    ],
  },
  "/faq": {
    title: "Laser Engraving Image Prep FAQ | LaserHuis Pro",
    description:
      "Answers about dithering, DPI, supported laser software (LightBurn, LaserGRBL, xTool, Glowforge), file formats, free limits and subscriptions.",
    h1: "Frequently asked questions",
    intro: "Everything about preparing images for laser engraving with LaserHuis Pro.",
    priority: 0.6,
    changefreq: "monthly",
    jsonLd: [
      breadcrumbs([["Home", "/"], ["FAQ", "/faq"]]),
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: ALL_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
    faq: true,
  },
  "/pricing": {
    title: "Pricing: Free, Monthly, Yearly & Lifetime | LaserHuis Pro",
    description:
      "Start free with daily image credits. Unlimited laser image preparation from €7/month, €50/year or €149 lifetime. Windows app users get online access free.",
    h1: "Pricing",
    intro: "Free daily uses for everyone. Subscriptions unlock unlimited processing; credit packs are available for occasional use.",
    priority: 0.7,
    changefreq: "monthly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Pricing", "/pricing"]]), WEB_APP],
  },
  "/tutorial": {
    title: "How to Prepare a Photo for Laser Engraving (Tutorial) | LaserHuis",
    description:
      "Step-by-step guide: what dithering is, which algorithm suits wood, slate, glass or metal, the right DPI, and how to export for LightBurn and LaserGRBL.",
    h1: "How to prepare a photo for laser engraving",
    intro: "Learn what dithering is, which algorithm fits each material and how to get sharp, high-contrast engravings.",
    priority: 0.7,
    changefreq: "monthly",
    jsonLd: [
      breadcrumbs([["Home", "/"], ["Tutorial", "/tutorial"]]),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to prepare a photo for laser engraving",
        totalTime: "PT2M",
        tool: [{ "@type": "HowToTool", name: "LaserHuis Pro (web browser)" }],
        step: [
          { "@type": "HowToStep", name: "Upload your photo", text: "Open LaserHuis Pro and upload a JPG, PNG, WebP, BMP or SVG image." },
          { "@type": "HowToStep", name: "Choose your material", text: "Pick the material you will engrave, for example plywood, slate, anodized aluminum or acrylic. The image analysis recommends one." },
          { "@type": "HowToStep", name: "Fine-tune", text: "Adjust brightness, contrast, gamma and dither strength, or choose another dithering algorithm." },
          { "@type": "HowToStep", name: "Set size and DPI", text: "Enter the output size in mm or inches and the DPI of your laser (300 DPI is a good default)." },
          { "@type": "HowToStep", name: "Download and engrave", text: "Download the PNG (DPI embedded) or SVG and import it into LightBurn, LaserGRBL, xTool Creative Space or Glowforge. Engrave in pass-through/threshold mode." },
        ],
      },
    ],
  },
  "/contact": {
    title: "Contact LaserHuis | Support for Laser Image Preparation",
    description: "Questions about LaserHuis Pro, your account or your laser engraving images? Contact our support team.",
    h1: "Contact",
    intro: "Get in touch with the LaserHuis team.",
    priority: 0.4,
    changefreq: "yearly",
    jsonLd: [breadcrumbs([["Home", "/"], ["Contact", "/contact"]])],
  },
  "/login": { title: "Log in | LaserHuis Pro", description: "Log in to your LaserHuis Pro account.", noindex: true },
  "/signup": { title: "Create a free account | LaserHuis Pro", description: "Create a free LaserHuis Pro account and get extra free images every day.", noindex: true },
  "/dashboard": { title: "Dashboard | LaserHuis Pro", description: "Your LaserHuis Pro account.", noindex: true },
  "/admin": { title: "Admin | LaserHuis Pro", description: "Admin", noindex: true },
};

function trimTo(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** SEO data for a tool page. */
export function toolSeo(id) {
  const t = TOOL_INDEX[id];
  if (!t) return null;
  const kw = capitalize(t.keyword);
  const longTitle = `${kw} for Laser Engraving – Free Online | LaserHuis`;
  const title = longTitle.length <= 65 ? longTitle : `${kw} – Free Laser Tool | LaserHuis`;
  const siblings = TOOL_CATALOG.find((c) => c.category === t.category).items.filter((x) => x.id !== id);
  return {
    title,
    description: trimTo(`${t.desc} Free online, no install. Best for ${t.bestFor}. Export PNG with DPI or SVG for LightBurn & LaserGRBL.`, 160),
    h1: t.name,
    intro: t.about,
    bestFor: t.bestFor,
    category: t.category,
    priority: 0.7,
    changefreq: "monthly",
    links: toolLinks(siblings.slice(0, 6).map((x) => x.id)),
    jsonLd: [
      breadcrumbs([["Home", "/"], ["Toolset", "/toolset"], [t.name, `/toolset/${id}`]]),
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: `${t.name} – ${SITE_NAME}`,
        url: `${SITE_URL}/toolset/${id}`,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any (web browser)",
        description: t.about,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        isPartOf: { "@id": `${SITE_URL}/#app` },
      },
    ],
  };
}

/** Normalised path -> SEO data (falls back to the home page data). */
export function getSeo(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const m = path.match(/^\/toolset\/([^/]+)$/);
  const data = m ? toolSeo(m[1]) : STATIC_ROUTES[path];
  if (!data) return { ...STATIC_ROUTES["/"], canonical: `${SITE_URL}/`, noindex: true, notFound: true };
  return { ...data, canonical: `${SITE_URL}${path === "/" ? "/" : path}` };
}

/** Every indexable URL, for the sitemap and the prerender step. */
export function indexablePaths() {
  return [
    ...Object.entries(STATIC_ROUTES).filter(([, v]) => !v.noindex).map(([p]) => p),
    ...TOOL_CATALOG.flatMap((c) => c.items.map((t) => `/toolset/${t.id}`)),
  ];
}
