// Tool catalog shared by the Toolset page, the SEO component and the build-time
// prerender script (scripts/prerender.mjs). Plain JS so Node can import it.
// name/desc are shown in the UI; keyword/bestFor/about feed the SEO content.

/** @typedef {{id:string,name:string,desc:string,keyword:string,bestFor:string,about:string}} CatalogTool */
/** @type {{category:string,desc:string,items:CatalogTool[]}[]} */
export const TOOL_CATALOG = [
  {
    "category": "Dithering",
    "desc": "Dithering algorithms optimized for laser engraving on every material type.",
    "items": [
      {
        "id": "dithering",
        "name": "Floyd-Steinberg",
        "desc": "Classic error-diffusion, best all-round. Excellent for wood and leather.",
        "keyword": "Floyd-Steinberg dithering",
        "bestFor": "wood, leather, cardboard",
        "about": "The most popular error-diffusion algorithm for diode and CO2 lasers. It spreads the rounding error of every pixel to its neighbours, so a grayscale photo turns into a fine black-and-white dot pattern that the laser can burn while keeping smooth gradients."
      },
      {
        "id": "atkinson",
        "name": "Atkinson",
        "desc": "Preserves highlights, ideal for portraits on wood and acrylic.",
        "keyword": "Atkinson dithering",
        "bestFor": "wood portraits, acrylic, anodized aluminum",
        "about": "Atkinson diffuses only part of the error, which keeps highlights clean and gives crisp, high-contrast results. It is a favourite for portraits and photos on light woods where blown-out skin tones look better than muddy greys."
      },
      {
        "id": "jarvis",
        "name": "Jarvis-Judice-Ninke",
        "desc": "Smooth gradients with wide error distribution. Best for detailed images.",
        "keyword": "Jarvis-Judice-Ninke dithering",
        "bestFor": "detailed photos on plywood, slate, tiles",
        "about": "Jarvis-Judice-Ninke spreads error over 12 neighbouring pixels. The result is the smoothest gradient of all classic algorithms, ideal for detailed photos and large engravings where banding would be visible."
      },
      {
        "id": "stucki",
        "name": "Stucki",
        "desc": "High-quality error diffusion with smooth tonal transitions.",
        "keyword": "Stucki dithering",
        "bestFor": "slate, marble, walnut, brass",
        "about": "Stucki is a refined version of Jarvis with sharper detail and smooth tonal transitions. It works very well on dark or hard materials such as slate, marble and walnut."
      },
      {
        "id": "sierra",
        "name": "Sierra",
        "desc": "Fast error diffusion with good detail preservation.",
        "keyword": "Sierra dithering",
        "bestFor": "balsa, cork, MDF",
        "about": "Sierra dithering offers a good balance between speed, detail and smooth tones. Use it on soft or porous materials such as cork and balsa where a slightly coarser pattern engraves more evenly."
      },
      {
        "id": "burkes",
        "name": "Burkes",
        "desc": "Balanced speed and quality error diffusion.",
        "keyword": "Burkes dithering",
        "bestFor": "painted tiles, MDF, cardstock",
        "about": "Burkes is a fast two-row error diffusion with balanced quality. A reliable choice for painted tiles and everyday engraving jobs."
      },
      {
        "id": "riemersma",
        "name": "Riemersma",
        "desc": "Hilbert curve path, unique organic texture without directional bias.",
        "keyword": "Riemersma dithering",
        "bestFor": "artistic engravings, leather, bamboo",
        "about": "Riemersma follows a Hilbert curve instead of scanning row by row, so it has no directional streaks or worm artifacts. It gives an organic texture that looks great on leather and bamboo."
      },
      {
        "id": "blue-noise",
        "name": "Blue Noise",
        "desc": "Film-like grain, no visible patterns. Natural looking on all materials.",
        "keyword": "blue noise dithering",
        "bestFor": "glass, acrylic, all materials",
        "about": "Blue noise dithering produces a film-like grain without any visible grid or pattern. It looks natural on almost every material and is especially good for glass and acrylic."
      },
      {
        "id": "green-noise",
        "name": "Green Noise",
        "desc": "Clustered, robust grain. Fewer isolated dots — less bleeding on wood, leather and cork.",
        "keyword": "green noise dithering",
        "bestFor": "wood, leather, cork, bleeding materials",
        "about": "Green noise dithering groups dots into small clusters instead of scattering single pixels. Clusters survive the laser much better than isolated dots, so you get cleaner tones on materials that char or bleed, with an adjustable cluster size."
      },
      {
        "id": "bayer-dither",
        "name": "Bayer Ordered",
        "desc": "Configurable 2×2 to 16×16 matrix. Great for metal and glass.",
        "keyword": "Bayer ordered dithering",
        "bestFor": "stainless steel, anodized aluminum, glass",
        "about": "Ordered (Bayer) dithering uses a fixed threshold matrix from 2×2 up to 16×16. The regular pattern engraves very consistently on metals and glass and is easy to predict."
      },
      {
        "id": "halftone",
        "name": "Halftone Dots",
        "desc": "AM screening dot patterns. Classic newspaper print look.",
        "keyword": "halftone dots",
        "bestFor": "wood signs, posters, cutting boards",
        "about": "Convert your photo into classic AM halftone dots like a newspaper print. Dot size and screen angle are adjustable so the dots match your laser spot size."
      },
      {
        "id": "halftone-hex",
        "name": "Hexagonal Halftone",
        "desc": "Honeycomb halftone grid for smoother tones and a premium engraved look.",
        "keyword": "hexagonal halftone",
        "bestFor": "wood signs, slate, anodized aluminum",
        "about": "Hexagonal halftone places dots on a honeycomb grid. Hexagonal packing covers the surface more evenly than a square grid, giving smoother gradients and a distinctive premium look. Dot size, angle and dot gain are adjustable."
      },
      {
        "id": "halftone-lines",
        "name": "Halftone Lines",
        "desc": "Line-based halftone screening. Bold and graphic.",
        "keyword": "halftone line screen",
        "bestFor": "wood, leather, stamps",
        "about": "A line-based halftone where line thickness follows image brightness. Gives a bold engraved look that resembles banknote and etching styles."
      },
      {
        "id": "crosshatch",
        "name": "Crosshatch",
        "desc": "Pen-and-ink crosshatch effect. Artistic and expressive.",
        "keyword": "crosshatch effect",
        "bestFor": "wood art, leather, paper",
        "about": "Turns your image into pen-and-ink crosshatching with up to four line directions. Perfect for vintage, hand-drawn style laser art."
      },
      {
        "id": "spiral",
        "name": "Spiral Dither",
        "desc": "Concentric spiral dithering pattern.",
        "keyword": "spiral dithering",
        "bestFor": "decorative engravings, coasters",
        "about": "A dithering pattern built from small spirals. A distinctive decorative look for coasters, gifts and art pieces."
      },
      {
        "id": "voronoi",
        "name": "Voronoi Stipple",
        "desc": "Organic stipple dot placement based on image brightness.",
        "keyword": "Voronoi stipple",
        "bestFor": "wood art, acrylic, leather",
        "about": "Places round dots of varying size based on brightness, like hand-made stipple art. Great for portraits and artistic engravings."
      }
    ]
  },
  {
    "category": "Threshold & Cleanup",
    "desc": "Essential pre-processing for cutting and clean engravings.",
    "items": [
      {
        "id": "threshold",
        "name": "Threshold (Binary)",
        "desc": "Hard black/white cutoff for cutting paths and clean line work.",
        "keyword": "image threshold (black and white)",
        "bestFor": "laser cutting, logos, stencils, line art",
        "about": "Converts every pixel to pure black or white at a cut-off you choose. Essential for logos, text, line art and anything you want to cut instead of engrave."
      },
      {
        "id": "stencil",
        "name": "Stencil Cut Prep",
        "desc": "Auto-threshold, erode/dilate for laser-cut stencil making.",
        "keyword": "stencil maker",
        "bestFor": "stencil film, cardboard, mylar",
        "about": "Prepares an image for cutting stencils: strong threshold, removal of small islands and bridging of thin gaps so the stencil stays in one piece."
      },
      {
        "id": "stamp-prep",
        "name": "Rubber Stamp Prep",
        "desc": "One-click invert, threshold and cleanup for rubber stamp engraving.",
        "keyword": "rubber stamp image prep",
        "bestFor": "laser rubber, stamp making",
        "about": "One-click preparation for laser-engraved rubber stamps: invert, high-contrast threshold and edge clean-up so letters and lines print sharply."
      },
      {
        "id": "morphological",
        "name": "Morphological Clean",
        "desc": "Erode/dilate to remove noise and clean edges in binary images.",
        "keyword": "erode and dilate cleanup",
        "bestFor": "cut paths, logos, scanned drawings",
        "about": "Erode removes thin specks and noise, dilate fills small gaps. Use it to clean up binary images before cutting or engraving."
      },
      {
        "id": "gamma-correct",
        "name": "Gamma Correction",
        "desc": "Fine-tune midtone response curve — critical for matching laser power.",
        "keyword": "gamma correction",
        "bestFor": "all materials, power calibration",
        "about": "Adjust the midtone curve to match how your material responds to laser power. A small gamma change often fixes engravings that come out too dark."
      },
      {
        "id": "curves",
        "name": "Curves Adjust",
        "desc": "Independent shadow, midtone, and highlight curve control.",
        "keyword": "tone curves",
        "bestFor": "portraits, photos on wood",
        "about": "Control shadows, midtones and highlights separately, just like curves in a photo editor, to get the exact tonal balance before dithering."
      }
    ]
  },
  {
    "category": "Enhancement",
    "desc": "Improve image quality for optimal laser results.",
    "items": [
      {
        "id": "auto-levels",
        "name": "Auto Levels",
        "desc": "Automatic histogram stretch for optimal brightness and contrast.",
        "keyword": "auto levels",
        "bestFor": "all photos",
        "about": "Automatically stretches the histogram so the darkest pixel becomes black and the brightest white. A quick first step that fixes flat, washed-out photos."
      },
      {
        "id": "portrait-optimizer",
        "name": "Portrait Optimizer",
        "desc": "Skin-tone aware prep for portraits — smooths skin, keeps detail.",
        "keyword": "portrait optimizer",
        "bestFor": "wood portraits, slate photos, memorials",
        "about": "Smooths skin texture and pores while keeping eyes, hair and facial structure sharp. Made for photo engravings of people and pets on wood and slate."
      },
      {
        "id": "sharpen",
        "name": "Sharpen",
        "desc": "Enhance edge detail for cleaner, crisper laser results.",
        "keyword": "image sharpening",
        "bestFor": "all materials",
        "about": "Enhances edges so fine details survive the dithering step. Moderate sharpening (30–60) usually gives the crispest laser result."
      },
      {
        "id": "unsharp-mask",
        "name": "Unsharp Mask",
        "desc": "Professional sharpening with separate radius and amount controls.",
        "keyword": "unsharp mask",
        "bestFor": "detailed photos, small engravings",
        "about": "Professional sharpening with separate radius and amount. Gives you precise control over which details get extra contrast."
      },
      {
        "id": "sketch",
        "name": "Pencil Sketch",
        "desc": "Convert photo to pencil sketch — stunning for wood portraits.",
        "keyword": "pencil sketch effect",
        "bestFor": "wood, acrylic, leather",
        "about": "Turns a photo into a pencil drawing. Engraves faster than a full photo and looks great on wood and acrylic gifts."
      },
      {
        "id": "noise-reduction",
        "name": "Noise Reduction",
        "desc": "Clean up image noise before dithering for cleaner engravings.",
        "keyword": "noise reduction",
        "bestFor": "phone photos, low-light images",
        "about": "Removes grain and JPEG noise before dithering, so the laser does not burn random specks."
      },
      {
        "id": "grayscale",
        "name": "Grayscale",
        "desc": "Perceptual luminance conversion for correct tonal rendering.",
        "keyword": "grayscale converter",
        "bestFor": "all materials",
        "about": "Converts colour images to grayscale with perceptual luminance weighting, the correct starting point for every laser engraving."
      },
      {
        "id": "high-contrast",
        "name": "High Contrast",
        "desc": "Maximize contrast for bold engravings on dark materials.",
        "keyword": "high contrast",
        "bestFor": "dark materials, slate, anodized aluminum",
        "about": "Pushes contrast for bold, readable engravings on dark or low-contrast materials."
      },
      {
        "id": "posterize",
        "name": "Posterize",
        "desc": "Reduce color levels for bold, graphic-style engravings.",
        "keyword": "posterize",
        "bestFor": "signs, graphics, multi-pass engraving",
        "about": "Reduces the image to a few gray levels for a bold graphic look, or to split work into separate power layers."
      },
      {
        "id": "blur",
        "name": "Blur",
        "desc": "Smooth gradients before dithering to reduce noise artifacts.",
        "keyword": "blur",
        "bestFor": "pre-dithering smoothing",
        "about": "A soft blur before dithering gives smoother gradients and fewer harsh dots on textured materials."
      },
      {
        "id": "vignette",
        "name": "Vignette / Fade Edges",
        "desc": "Darken edges for focused center engravings. Great on wood and leather.",
        "keyword": "vignette (fade edges)",
        "bestFor": "wood, leather, plaques",
        "about": "Darkens or fades the edges so the engraving blends into the material and draws the eye to the centre."
      },
      {
        "id": "pixelate",
        "name": "Pixelate / Chunky",
        "desc": "Large pixel blocks — retro pixel art style or coarse material prep.",
        "keyword": "pixelate",
        "bestFor": "cork, thick wood, pixel art",
        "about": "Turns the image into large blocks. Useful for coarse materials and retro pixel-art designs."
      }
    ]
  },
  {
    "category": "Line Art & Vector",
    "desc": "Convert images to clean line art, vectors, and SVG engrave paths.",
    "items": [
      {
        "id": "line-drawing",
        "name": "Line Drawing",
        "desc": "Extract clean line art from photos with adjustable thickness.",
        "keyword": "photo to line drawing",
        "bestFor": "wood signs, acrylic, cutting",
        "about": "Extracts clean outlines from photos with adjustable line thickness, ready for fast line engraving or cutting."
      },
      {
        "id": "edge-detection",
        "name": "Edge Detection",
        "desc": "Sobel operator edge extraction for precise outlines.",
        "keyword": "edge detection",
        "bestFor": "line art, outlines",
        "about": "Uses the Sobel operator to find edges and turn them into outlines for a line-art style engraving."
      },
      {
        "id": "svg-trace",
        "name": "SVG Contour Trace",
        "desc": "Convert to SVG vector contours for cutting or engraving paths.",
        "keyword": "image to SVG converter",
        "bestFor": "laser cutting, vector engraving",
        "about": "Traces your image into SVG vector contours that you can import into LightBurn, LaserGRBL or any vector software for cutting or line engraving."
      },
      {
        "id": "svg-stipple",
        "name": "SVG Stipple",
        "desc": "Stippled SVG dot artwork with variable dot sizes.",
        "keyword": "SVG stipple art",
        "bestFor": "vector engraving, plotters",
        "about": "Creates an SVG of circles with variable size. Perfect for vector engraving or pen plotters."
      },
      {
        "id": "svg-lines-fill",
        "name": "SVG Horizontal Fill",
        "desc": "Horizontal fill lines as SVG — standard laser fill engrave format.",
        "keyword": "SVG line fill",
        "bestFor": "vector fill engraving",
        "about": "Generates horizontal fill lines as SVG, the standard fill mode of laser engravers. Set the line pitch to match your LPI."
      },
      {
        "id": "fill-hatch",
        "name": "Fill Hatch SVG",
        "desc": "Angled hatch fill over dark areas — perfect for LightBurn vector layers.",
        "keyword": "fill hatch SVG",
        "bestFor": "LightBurn, RDWorks",
        "about": "Draws diagonal hatch lines only over dark areas, ready for a vector fill pass in LightBurn or RDWorks."
      }
    ]
  },
  {
    "category": "Generative Art (SVG)",
    "desc": "Variable-thickness SVG paths — cut lines on a laser to reveal the image in wood, acrylic, or metal.",
    "items": [
      {
        "id": "spiral-art",
        "name": "Spiral Line Art",
        "desc": "Single continuous spiral where line width maps to image brightness.",
        "keyword": "spiral line art",
        "bestFor": "wood, acrylic, laser cutting",
        "about": "Converts your image into one continuous spiral where the line thickness follows brightness. A striking art piece in a single vector path."
      },
      {
        "id": "concentric-rings",
        "name": "Concentric Rings",
        "desc": "Concentric circular rings with variable stroke width.",
        "keyword": "concentric rings art",
        "bestFor": "wood, acrylic, metal",
        "about": "Builds the image from concentric circles with variable stroke width, a modern art style for cutting or engraving."
      },
      {
        "id": "parallel-lines-art",
        "name": "Parallel Lines Art",
        "desc": "Variable-thickness parallel lines — clean and elegant.",
        "keyword": "parallel lines art",
        "bestFor": "wood, acrylic, cut art",
        "about": "Variable-thickness parallel lines form the picture. Popular for laser-cut wall art."
      },
      {
        "id": "dot-art",
        "name": "Dot Grid Art",
        "desc": "Variable-size dot grid — darker areas get larger dots.",
        "keyword": "dot grid art",
        "bestFor": "acrylic, metal, signs",
        "about": "A grid of dots where darker areas get larger dots, exported as SVG for engraving or cutting."
      },
      {
        "id": "waveform-art",
        "name": "Waveform Art",
        "desc": "Sine wave rows modulated by brightness — stunning portrait style.",
        "keyword": "waveform line art",
        "bestFor": "portraits, wall art",
        "about": "Rows of sine waves whose amplitude follows image darkness. Stunning for portraits and music-themed gifts."
      },
      {
        "id": "zigzag-art",
        "name": "Zigzag Art",
        "desc": "Angular zigzag rows with variable amplitude from image brightness.",
        "keyword": "zigzag line art",
        "bestFor": "geometric engravings",
        "about": "Rows of zigzag paths with variable amplitude for a sharp, geometric look."
      }
    ]
  },
  {
    "category": "3D & Depth",
    "desc": "Generate 3D illusion effects and depth maps for raised engravings.",
    "items": [
      {
        "id": "3d-emboss",
        "name": "3D Emboss",
        "desc": "Embossed 3D illusion effect — great for relief-style engraving.",
        "keyword": "3D emboss effect",
        "bestFor": "wood, slate, signs",
        "about": "Creates an embossed 3D illusion from a flat image for raised-look engravings."
      },
      {
        "id": "3d-lithophane",
        "name": "3D Lithophane",
        "desc": "Lithophane-style depth map with directional lighting simulation.",
        "keyword": "lithophane depth map",
        "bestFor": "lithophanes, 3D engraving, CNC",
        "about": "Generates a lithophane-style depth map with directional lighting, ready for 3D engraving or relief work."
      },
      {
        "id": "3d-relief",
        "name": "3D Relief",
        "desc": "Combine original photo with emboss for relief carving effect.",
        "keyword": "3D relief effect",
        "bestFor": "wood carving, relief engraving",
        "about": "Blends the original photo with an emboss for a carved relief look."
      },
      {
        "id": "power-map",
        "name": "Laser Power Map",
        "desc": "Pure grayscale depth map for variable-power engravers. No dithering.",
        "keyword": "laser power map",
        "bestFor": "3D engraving, fiber and CO2 lasers",
        "about": "Converts the image into a grayscale power map for variable-power engraving. Each pixel value equals a laser power percentage between your min and max."
      },
      {
        "id": "wood-burn-preview",
        "name": "Wood Burn Preview",
        "desc": "Sepia simulation to preview how your engraving will look on wood.",
        "keyword": "wood burn preview",
        "bestFor": "wood",
        "about": "Preview how your engraving will look burned into wood with warm sepia tones, before you waste material."
      }
    ]
  },
  {
    "category": "Transform & Layout",
    "desc": "Rotate, flip, resize, and arrange images for your laser bed.",
    "items": [
      {
        "id": "upscale",
        "name": "AI Upscale 2×",
        "desc": "Smart interpolation upscaling for low-res source images.",
        "keyword": "image upscaler",
        "bestFor": "low-resolution photos, logos",
        "about": "Upscales your image up to 4× with smart interpolation and post-sharpening, so low-resolution pictures engrave without blocky pixels."
      },
      {
        "id": "rotate-90",
        "name": "Rotate 90°",
        "desc": "Rotate clockwise 90°. Fit portrait to landscape laser beds.",
        "keyword": "rotate image 90°",
        "bestFor": "all materials",
        "about": "Rotate your image 90° clockwise to fit your laser bed or material orientation."
      },
      {
        "id": "rotate-180",
        "name": "Rotate 180°",
        "desc": "Rotate 180° — correct upside-down material loading.",
        "keyword": "rotate image 180°",
        "bestFor": "all materials",
        "about": "Rotate your image 180° when the material is loaded upside down."
      },
      {
        "id": "rotate-270",
        "name": "Rotate 270°",
        "desc": "Rotate 270° clockwise (90° counter-clockwise).",
        "keyword": "rotate image 270°",
        "bestFor": "all materials",
        "about": "Rotate your image 90° counter-clockwise."
      },
      {
        "id": "flip-h",
        "name": "Flip Horizontal",
        "desc": "Mirror image horizontally — essential for reverse engraving on acrylic.",
        "keyword": "mirror image (flip horizontal)",
        "bestFor": "acrylic reverse engraving, glass, stamps",
        "about": "Mirror your image horizontally, essential for reverse engraving on the back of acrylic and glass and for rubber stamps."
      },
      {
        "id": "flip-v",
        "name": "Flip Vertical",
        "desc": "Flip image vertically.",
        "keyword": "flip image vertically",
        "bestFor": "all materials",
        "about": "Flip your image vertically."
      },
      {
        "id": "tile-repeat",
        "name": "Tile Repeat",
        "desc": "Repeat image in a grid pattern. For seamless pattern engravings.",
        "keyword": "tile repeat pattern",
        "bestFor": "pattern engraving, wrapping, boxes",
        "about": "Repeat your image in a grid of columns and rows for seamless pattern engravings."
      },
      {
        "id": "invert",
        "name": "Invert",
        "desc": "Invert colors for materials that engrave light-on-dark.",
        "keyword": "invert image",
        "bestFor": "slate, anodized aluminum, dark materials",
        "about": "Invert the colours for materials that engrave light on dark, such as slate, black anodized aluminum and painted surfaces."
      },
      {
        "id": "background-removal",
        "name": "Background Removal",
        "desc": "Remove white/light backgrounds for clean logo engravings.",
        "keyword": "background remover",
        "bestFor": "logos, product photos",
        "about": "Remove white or light backgrounds instantly so only your subject or logo gets engraved."
      },
      {
        "id": "dark-bg-removal",
        "name": "Dark Background Removal",
        "desc": "Remove black/dark backgrounds — for logos on dark backgrounds.",
        "keyword": "dark background remover",
        "bestFor": "logos on black backgrounds",
        "about": "Remove black or dark backgrounds from logos and images, the opposite of standard background removal."
      }
    ]
  }
];

/** @type {Record<string, CatalogTool & {category:string}>} */
export const TOOL_INDEX = Object.fromEntries(
  TOOL_CATALOG.flatMap((c) => c.items.map((t) => [t.id, { ...t, category: c.category }]))
);
