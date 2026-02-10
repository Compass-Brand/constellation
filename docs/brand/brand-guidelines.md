# Compass-Brand: Master Design System & Style Guide

**Version:** 4.0
**Last Updated:** December 2024
**Concept:** "Nature's Efficiency"
**Vibe:** Sophisticated, Calm, Urgent, Expansive, Wise.

---

## Table of Contents

1. [Core Philosophy](#1-core-philosophy)
2. [Brand Architecture](#2-brand-architecture)
3. [Logo System](#3-logo-system)
4. [Verbal Identity](#4-verbal-identity-voice--tone)
5. [Color System](#5-color-system)
6. [Typography](#6-typography)
7. [Spacing & Layout](#7-spacing--layout)
8. [Imagery & Texture](#8-imagery--texture)
9. [Data Visualization](#9-data-visualization)
10. [UI Components](#10-ui-components)
11. [Interaction & Motion](#11-interaction--motion)
12. [Accessibility](#12-accessibility)
13. [Responsive Design](#13-responsive-design)
14. [Product-Specific Guidelines](#14-product-specific-guidelines)
15. [Implementation Reference](#15-implementation-reference)
16. [Do's and Don'ts](#16-dos-and-donts)

---

## 1. Core Philosophy

### The Concept: Nature's Efficiency

The design language draws a parallel between the effortless speed of the savannah (nature's efficiency) and the "Flow" found in integrated Lean/Six Sigma methodology (iTLS).

**It is not "safari" themed; it is biomimetic.**

We study how nature solves problems—efficiency without waste, speed without chaos, complexity without clutter—and apply those principles to digital experiences.

### The Lens: Ruthless Essentialism

Nature does not waste energy. A cheetah does not run without purpose; a river follows the path of least resistance.

In our UI, every pixel must have a purpose. If a line, a shadow, or a word does not add clarity or aid navigation, it is "waste" (Muda) and must be removed.

**Decision Framework:**

- Does this element add clarity? → Keep
- Does this element aid navigation? → Keep
- Is this element purely decorative without functional benefit? → Remove
- Could this be simpler while maintaining function? → Simplify

### Brand Personality Dimensions

Using Jennifer Aaker's framework, Compass-Brand embodies:

| Dimension          | Expression                        | NOT This               |
| ------------------ | --------------------------------- | ---------------------- |
| **Competence**     | Reliable, intelligent, successful | Rigid, cold, corporate |
| **Sophistication** | Refined, wise, elevated           | Pretentious, exclusive |
| **Ruggedness**     | Resilient, grounded, capable      | Aggressive, harsh      |
| **Sincerity**      | Down-to-earth, honest, helpful    | Naive, simplistic      |

---

## 2. Brand Architecture

### Organizational Structure

```text
Compass-Brand LLC (Parent Company)
│
├── PRODUCTS DIVISION
│   │
│   ├── Compass-Initiative (compass-initiative.com)
│   │   └── FREE Knowledge Hub
│   │       ├── Open learning platform
│   │       ├── Community forums
│   │       ├── Certifications (free/paid)
│   │       └── Ask-an-Expert (AI-powered)
│   │
│   └── Compass-Modules Portal (compass-modules.com)
│       └── SaaS Platform with Modules:
│           ├── Factory-Compass (Manufacturing)
│           ├── Marketing Module (Brand Development)
│           ├── General Tools (Skills Matrix, Kanban, etc.)
│           ├── CRM Category
│           └── Compass-Forge (AI Development Platform)
│
├── SERVICES DIVISION
│   ├── Consulting Services (iTLS implementation)
│   └── Marketing Agency Services
│
└── INFRASTRUCTURE
    ├── Zitadel (Unified SSO)
    ├── Supabase (Database)
    ├── Archon (Knowledge Management)
    └── Infisical (Secrets)
```

### Brand Hierarchy

| Level                  | Application                         | Logo Usage                     |
| ---------------------- | ----------------------------------- | ------------------------------ |
| **Master Brand**       | Compass-Brand                       | Full logo, all colors          |
| **Product Lines**      | Compass-Initiative, Compass-Modules | Logo + product name lockup     |
| **Individual Modules** | Factory-Compass, Marketing, CRM     | Module icon + Compass wordmark |
| **Services**           | Consulting, Agency                  | Full logo on collateral        |

---

## 3. Logo System

### The Compass Mark

The Compass-Brand logo is a unified mark that seamlessly integrates a stylized letter "C" with an 8-pointed compass rose. This design embodies the brand's core mission: providing clear direction through integrated methodology.

**Design Elements:**

1. **The "C" Letterform**

   - A bold, open "C" shape forms the central element
   - Clean, modern curves with confident weight
   - Represents "Compass" - the brand name

2. **The Compass Rose**

   - An 8-pointed star surrounds and integrates with the "C"
   - Four major cardinal points (N, E, S, W) with North being most prominent
   - Four minor intermediate points complete the rose
   - The East and West points emerge from the open ends of the "C"

3. **Unified Integration**
   - The "C" and compass rose share edges and flow into each other
   - Negative space inside the "C" creates clear letterform recognition
   - Outer edges of the "C" blend seamlessly into compass points
   - Symbolizes the integration of Lean, TOC, and Six Sigma into one unified methodology (iTLS)

**Design Characteristics:**

- **Style:** Geometric with organic curves—modern yet timeless
- **Feeling:** Confident, directional, guiding
- **Symbolism:** Navigation, integration, finding the path forward
- **Aspect Ratio:** Approximately 1.04:1 (438 x 423 units)

### Logo Color Specifications

The logo uses a monochromatic golden palette—warm, sophisticated, representing wisdom and the "golden path":

| Application              | Hex                   | Description                                        |
| ------------------------ | --------------------- | -------------------------------------------------- |
| **Full Color (Primary)** | `#BEA16F` – `#BEA272` | Golden ochre range, used for standard applications |
| **On Light Backgrounds** | `#1A1A1A`             | Deep Charcoal monochrome                           |
| **On Dark Backgrounds**  | `#FFFFFF`             | Bone White monochrome                              |
| **On Dark (Accent)**     | `#C2A676`             | Goldenrod Ochre monochrome                         |

### Logo Variations

| Version                 | File                 | Use Case                                    |
| ----------------------- | -------------------- | ------------------------------------------- |
| **Full Color (Vector)** | Pending creation (see tasks below) | Primary usage, scalable applications, print |
| **Full Color (Raster)** | Pending creation (see tasks below) | Web, presentations, documents               |
| **Monochrome Dark**     | (derive from source) | Light backgrounds, single-color print       |
| **Monochrome Light**    | (derive from source) | Dark backgrounds, reversed applications     |
| **Favicon/Icon**        | 32x32, 64x64 crops   | Browser tabs, app icons                     |

**Logo Asset Tasks** (tracked in GitHub Issues):

- Create vector SVG logo (Full Color)
- Export raster PNG logo (Full Color)
- Generate favicon/icon crops (32x32, 64x64)
- Update this table with actual file paths

**Note:** Logo assets pending creation. Always use the SVG for print and large-format applications. Use PNG for screen-based applications where vector support is limited.

### Clear Space

Minimum clear space around logo equals **the width of one directional point** of the compass. This exclusion zone protects logo integrity.

```text
    ┌─────────────────────┐
    │    X               │
    │  ┌─────────┐       │
    │ X│  LOGO   │X      │
    │  └─────────┘       │
    │    X               │
    └─────────────────────┘

    X = width of one compass point
```

### Minimum Sizes

| Medium      | Minimum Width               |
| ----------- | --------------------------- |
| **Print**   | 20mm                        |
| **Digital** | 64px                        |
| **Favicon** | 16px (simplified mark only) |

### Logo Placement

**Preferred Positions:**

- Top-left corner (navigation headers)
- Centered (hero sections, marketing)
- Bottom-left (footers, documents)

**Avoid:**

- Bottom-right (feels unanchored)
- Crowded placements with competing visuals

### Logo Don'ts

- Never stretch or distort proportions
- Never rotate the compass mark
- Never change to unapproved colors
- Never add effects (shadows, glows, outlines)
- Never place over busy/low-contrast imagery
- Never rearrange or separate elements
- Never use outdated versions
- Never recreate or approximate—use source files only

---

## 4. Verbal Identity (Voice & Tone)

### Brand Archetype: The Seasoned Expedition Leader

We sound like a guide who has traversed this terrain before. We state facts and observations, not opinions. We've seen what works and what doesn't—and we share that knowledge freely.

### Core Voice Principles

**Urgent, not Panic:** We acknowledge the speed of the market without inducing anxiety.

| Avoid                                                        | Use                                                   |
| ------------------------------------------------------------ | ----------------------------------------------------- |
| "It is important to consider optimizing your workflow soon." | "Inefficiency compounds daily. Correct the flow now." |
| "You might want to think about..."                           | "The data points here. Act accordingly."              |

**Wise, not Arrogant:** We let the data lead.

| Avoid                                          | Use                                                |
| ---------------------------------------------- | -------------------------------------------------- |
| "We are the smartest consultants in the room." | "Data reveals the path. We just help you walk it." |
| "Our proprietary methodology..."               | "Proven patterns, applied precisely."              |

**Definitive, not Floating:** End statements with conviction.

| Avoid                                    | Use                                        |
| ---------------------------------------- | ------------------------------------------ |
| "This could potentially help improve..." | "This improves throughput by 23%."         |
| "We're excited to announce..."           | "Now available: real-time flow analytics." |

**Life Partners, not Vendors:** We're in this together for the long haul.

| Avoid                                | Use                                                  |
| ------------------------------------ | ---------------------------------------------------- |
| "Our engagement concludes when..."   | "We'll check in quarterly to ensure sustained flow." |
| "As your consultant, I recommend..." | "Here's what the data tells us to do next."          |

### Brand Vocabulary

Use words related to terrain, navigation, and physics:

**Primary Keywords:**
Trajectory, Velocity, Terrain, Horizon, Vector, Grounding, Calibrate, Flow, Signal, Noise

**Secondary Keywords:**
Navigate, Course-correct, Momentum, Friction, Threshold, Headwind, Bearing, Waypoint, Expedition, Summit, Compass, Path, Journey

### Words to Avoid

Never use these marketing buzzwords:

- "Game-changing"
- "Revolutionary"
- "Cutting-edge"
- "Best-in-class"
- "Synergy"
- "Leverage" (as a verb)
- "Amazing"
- "Excited to announce"
- "Thought leader"
- "Disruptive"

### Grammar & Style Rules

- **Headlines:** Sentence case with period at end (definitive, not floating)
- **Body:** Active voice, present tense preferred
- **Tone:** Warm, a little witty, always smart
- **Jargon:** Define iTLS terms on first use; avoid unexplained acronyms
- **Numbers:** Use numerals for data/statistics ("23% improvement" not "twenty-three percent")

### Value Proposition Formula

> "We help **(X)** do **(Y)** by doing **(Z)**."

**Master Example:**
"We help operations leaders achieve continuous flow by integrating Lean, TOC, and Six Sigma into a unified diagnostic platform."

**Product Examples:**

- **Compass-Initiative:** "We help anyone learn operational excellence by providing free, accessible iTLS education."
- **Factory-Compass:** "We help manufacturers identify constraints by visualizing real-time production flow."
- **Marketing Module:** "We help businesses build authentic brands by guiding them through a structured development process."

---

## 5. Color System

The palette is a high-contrast system using deep, dark neutrals to ground the "technical" aspects, warm earth tones for the "human/organic" aspects, and a clean cream canvas for readability.

### Primary Brand Colors

| Name                            | Hex       | RGB           | HSL         | Role                                                                                                                    |
| ------------------------------- | --------- | ------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Deep Charcoal** (The Void)    | `#1A1A1A` | 26, 26, 26    | 0° 0% 10%   | Primary dark background. Hero sections, footers, high-impact UI. Represents the unknown the Compass guides you through. |
| **Savannah Cream** (The Canvas) | `#F7F5F0` | 247, 245, 240 | 43° 30% 95% | Primary light background. Body content, articles, operational tools. Easy on eyes for extended use.                     |
| **Goldenrod Ochre** (The Spark) | `#C2A676` | 194, 166, 118 | 38° 35% 61% | Primary action color. Buttons, active states, data highlights, logo. The color of the compass needle.                   |

### Secondary & Support Colors

| Name              | Hex       | RGB           | Role                                                                                         |
| ----------------- | --------- | ------------- | -------------------------------------------------------------------------------------------- |
| **Sage Wisdom**   | `#4A5D4E` | 74, 93, 78    | Secondary accents, success states, growth iconography. Bridge between organic and corporate. |
| **Slate Horizon** | `#5C6B7F` | 92, 107, 127  | Subheader text, inactive icons, neutral borders. Stability and trust.                        |
| **Bone White**    | `#FFFFFF` | 255, 255, 255 | Text on dark backgrounds, card backgrounds, form inputs.                                     |

### Utility Colors

| Name                           | Hex       | RGB           | Role                                                           |
| ------------------------------ | --------- | ------------- | -------------------------------------------------------------- |
| **Burnt Clay** (Error/Alert)   | `#A05040` | 160, 80, 64   | Replaces harsh digital red. Warnings, errors, negative trends. |
| **Mist Grey** (Subtle Borders) | `#E5E5E5` | 229, 229, 229 | Subtle dividers where Slate is too heavy.                      |
| **Amber Caution**              | `#D4A84B` | 212, 168, 75  | Warning states, pending actions, in-progress indicators.       |

### Logo-Derived Colors

These colors are extracted from the logo and may be used for brand-consistent accents:

| Name                    | Hex       | Use                          |
| ----------------------- | --------- | ---------------------------- |
| **Logo Gold Primary**   | `#BEA16F` | Logo mark, special emphasis  |
| **Logo Gold Secondary** | `#BEA272` | Logo elements, brand accents |
| **Logo Gold Tertiary**  | `#BDA271` | Subtle brand touches         |

### Color Contrast Requirements

All text must meet WCAG AA standards:

| Combination                      | Contrast Ratio | Status   |
| -------------------------------- | -------------- | -------- |
| Deep Charcoal on Savannah Cream  | 12.6:1         | Pass AAA |
| Deep Charcoal on Bone White      | 15.1:1         | Pass AAA |
| Goldenrod Ochre on Deep Charcoal | 6.2:1          | Pass AA  |
| Bone White on Deep Charcoal      | 15.1:1         | Pass AAA |
| Slate Horizon on Savannah Cream  | 4.8:1          | Pass AA  |
| Burnt Clay on Bone White         | 5.4:1          | Pass AA  |

### CSS Custom Properties

```css
:root {
  /* Primary */
  --color-charcoal: #1a1a1a;
  --color-cream: #f7f5f0;
  --color-goldenrod: #c2a676;

  /* Secondary */
  --color-sage: #4a5d4e;
  --color-slate: #5c6b7f;
  --color-white: #ffffff;

  /* Utility */
  --color-error: #a05040;
  --color-warning: #d4a84b;
  --color-border: #e5e5e5;

  /* Logo Colors */
  --color-logo-primary: #bea16f;
  --color-logo-secondary: #bea272;

  /* Semantic Mappings */
  --color-background: var(--color-cream);
  --color-background-dark: var(--color-charcoal);
  --color-text-primary: var(--color-charcoal);
  --color-text-secondary: var(--color-slate);
  --color-text-inverse: var(--color-white);
  --color-action-primary: var(--color-goldenrod);
  --color-success: var(--color-sage);
  --color-destructive: var(--color-error);
}
```

### Approved Color Pairings

| Background | Text     | Accent    | Use Case                        |
| ---------- | -------- | --------- | ------------------------------- |
| Cream      | Charcoal | Goldenrod | Standard content pages          |
| Charcoal   | White    | Goldenrod | Hero sections, footers          |
| White      | Charcoal | Sage      | Cards, forms, elevated content  |
| Sage       | White    | Goldenrod | Success banners, growth metrics |

### Forbidden Pairings

- Goldenrod text on Cream (fails contrast)
- Slate text on Charcoal (fails contrast)
- Burnt Clay on Sage (poor legibility)
- Logo Gold variants as body text (reserved for brand marks)

---

## 6. Typography

A pairing that balances editorial wisdom with modern utility.

### Type Scale

| Level          | Size             | Line Height | Weight         | Use                          |
| -------------- | ---------------- | ----------- | -------------- | ---------------------------- |
| **Display**    | 72px (4.5rem)    | 1.1         | Bold (700)     | Hero headlines only          |
| **H1**         | 48px (3rem)      | 1.2         | Bold (700)     | Page titles                  |
| **H2**         | 36px (2.25rem)   | 1.25        | Semibold (600) | Section headers              |
| **H3**         | 30px (1.875rem)  | 1.3         | Semibold (600) | Subsection headers           |
| **H4**         | 24px (1.5rem)    | 1.4         | Medium (500)   | Card titles                  |
| **H5**         | 20px (1.25rem)   | 1.4         | Medium (500)   | Minor headings               |
| **Body Large** | 18px (1.125rem)  | 1.7         | Regular (400)  | Lead paragraphs              |
| **Body**       | 16px (1rem)      | 1.6         | Regular (400)  | Standard body text           |
| **Body Small** | 14px (0.875rem)  | 1.5         | Regular (400)  | Secondary text, UI labels    |
| **Caption**    | 12px (0.75rem)   | 1.4         | Regular (400)  | Captions, fine print         |
| **Data**       | 11px (0.6875rem) | 1.3         | Medium (500)   | Chart labels, technical data |

### Font Families

**Headlines (Editorial Serif):**

- **Primary:** Playfair Display
- **Fallback:** Georgia, "Times New Roman", serif

**Body & UI (Geometric Sans):**

- **Primary:** Inter
- **Alternates:** DM Sans, Montserrat
- **Fallback:** -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif

### Typography Contexts

| Context     | Font                      | Vibe                          |
| ----------- | ------------------------- | ----------------------------- |
| Headlines   | Playfair Display          | Authoritative, historic, wise |
| Body Text   | Inter                     | Technical, modern, reliable   |
| Navigation  | Inter (Medium/Semibold)   | Clear, functional             |
| Data/Charts | Inter (All-caps, small)   | Technical dashboard aesthetic |
| Quotes      | Playfair Display (Italic) | Thoughtful, distinguished     |

### Line Height & Spacing Rules

- **Headlines:** 1.1–1.3 (tight)
- **Body Copy:** 1.5–1.7 (comfortable reading)
- **UI Elements:** 1.4–1.5 (balanced)

**Letter Spacing:**

- Headlines: -0.02em (slightly tighter)
- Body: 0 (default)
- All-caps labels: 0.05em (slightly looser)

### Typography Don'ts

- Never use ALL CAPS in body paragraphs
- Never use more than 2 font weights in a single component
- Never stretch or compress type
- Never use font sizes smaller than 12px for readable text
- Never exceed 75 characters per line for body text
- Never use the logo colors for body text

### CSS Implementation

```css
:root {
  --font-headline: "Playfair Display", Georgia, serif;
  --font-body: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;

  /* Type Scale */
  --text-display: 4.5rem;
  --text-h1: 3rem;
  --text-h2: 2.25rem;
  --text-h3: 1.875rem;
  --text-h4: 1.5rem;
  --text-h5: 1.25rem;
  --text-body-lg: 1.125rem;
  --text-body: 1rem;
  --text-body-sm: 0.875rem;
  --text-caption: 0.75rem;
  --text-data: 0.6875rem;
}
```

---

## 7. Spacing & Layout

### The 8pt Grid

All sizing, spacing, and dimensions map to multiples of 8px. This creates visual rhythm and simplifies implementation.

### Spacing Scale

| Token        | Value | Use                                   |
| ------------ | ----- | ------------------------------------- |
| `--space-1`  | 4px   | Inline icon gaps, tight padding       |
| `--space-2`  | 8px   | Related items, form field gaps        |
| `--space-3`  | 12px  | List items, button padding (vertical) |
| `--space-4`  | 16px  | Standard component gaps               |
| `--space-5`  | 20px  | Card padding (small)                  |
| `--space-6`  | 24px  | Card padding (standard), section gaps |
| `--space-8`  | 32px  | Large component spacing               |
| `--space-10` | 40px  | Section padding                       |
| `--space-12` | 48px  | Major section breaks                  |
| `--space-16` | 64px  | Page section spacing                  |
| `--space-20` | 80px  | Hero sections                         |
| `--space-24` | 96px  | Major page divisions                  |
| `--space-32` | 128px | Maximum whitespace (Space = Luxury)   |

### Layout Patterns

**The Horizontal Split:**

- Dark Header (Immersive) vs. Light Body (Readable)
- Header height: 64px
- Sidebar width: 260px (expanded), 64px (collapsed)

**The "Savannah Horizon":**
On desktop, aim for asymmetrical balance:

- 40% text (left)
- 60% imagery/negative space (right)

This mimics the vastness of a landscape and prevents claustrophobic layouts.

**Container Widths:**

| Size    | Max Width | Use                          |
| ------- | --------- | ---------------------------- |
| Narrow  | 640px     | Blog posts, focused content  |
| Default | 1024px    | Standard pages               |
| Wide    | 1280px    | Dashboards, data-heavy pages |
| Full    | 1400px    | Admin interfaces             |

### Grid System

```css
/* Standard 12-column grid */
.grid-standard {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-6); /* 24px */
}

/* Responsive auto-fit columns */
.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-6);
}
```

### The "Thread"

A visual connection element:

- Thin vertical Goldenrod line (`#C2A676`)
- Runs through center or left margin
- Functions as Scroll Progress Indicator
- As user scrolls, line fills or "bead" travels down
- Represents the continuous journey of improvement

---

## 8. Imagery & Texture

### The "Savannah Velocity" Aesthetic

Instead of static photos, imagery should imply motion and scale.

### Hero Imagery

**Style:** Cinematic, wide-angle shots of landscapes (plains, mountains, savannahs) at golden hour.

**Treatment:**

- Apply 20-30% opacity dark overlay for text contrast
- Ensure focal point doesn't conflict with text placement
- Prefer horizontal compositions that extend beyond viewport edges

**Motion Metaphors:**
Use high-speed photography concepts to represent "Flow":

- Blur of a cheetah mid-sprint
- Rushing water over smooth stones
- Wind through tall grass
- Murmuration of birds
- Aerial views of winding rivers

### The "Tech" Overlay

Overlay organic images with subtle technical elements:

| Element          | Specification                                            |
| ---------------- | -------------------------------------------------------- |
| Grid lines       | Fine white lines, 10% opacity                            |
| Crosshairs       | Small "+" at intersections                               |
| Data coordinates | e.g., "Lat: 34.05, Flow: 98%" in caption-size sans-serif |

This bridges the organic and technical aspects of our brand.

### Background Textures

**Topography Pattern:**

- Very faint (5% opacity) topographic map lines
- Used on Cream backgrounds
- Creates subtle depth without distraction

**Particle Effects (Dark Sections):**

- WebGL-powered flowing golden particles
- React to mouse movement
- Simulate wind, data streams, or "flow"
- Performance note: Use sparingly, provide fallback for low-power devices

### Photography Style Rules

| Attribute           | Direction                                                                       |
| ------------------- | ------------------------------------------------------------------------------- |
| **Lighting**        | Warm, natural light (golden hour preferred)                                     |
| **Composition**     | Wide, expansive, room to breathe                                                |
| **Color Treatment** | Warm tones, slightly desaturated for sophistication                             |
| **Subject Matter**  | Landscapes, nature patterns, motion                                             |
| **Avoid**           | Stock photos with people pointing at screens, handshakes, generic office scenes |

### Photography Don'ts

- Never place text directly over faces
- Never use harsh, clinical lighting
- Never use busy backgrounds that compete with UI
- Never stretch or distort images
- Never use images with visible watermarks

---

## 9. Data Visualization

### The "Compass Data Suite"

Data is the terrain. It should look like telemetry from a high-tech expedition, not a spreadsheet.

### Chart Styling

| Element                | Specification                           |
| ---------------------- | --------------------------------------- |
| **Background**         | Transparent or 5% opacity Sage Wisdom   |
| **Primary trend line** | Goldenrod Ochre (`#C2A676`), 2px width  |
| **Secondary data**     | Slate Horizon (`#5C6B7F`), 1px width    |
| **Projections**        | Dotted line in Deep Charcoal            |
| **Grid lines**         | Mist Grey (`#E5E5E5`), 1px, 50% opacity |
| **Axis labels**        | Caption size (12px), Slate Horizon      |

### Status Indicators

| State              | Color           | Hex       | Use                          |
| ------------------ | --------------- | --------- | ---------------------------- |
| Success/Positive   | Sage Wisdom     | `#4A5D4E` | Met targets, healthy metrics |
| Warning/Caution    | Amber Caution   | `#D4A84B` | Approaching thresholds       |
| Error/Negative     | Burnt Clay      | `#A05040` | Missed targets, problems     |
| Neutral/Pending    | Slate Horizon   | `#5C6B7F` | No status, awaiting data     |
| Active/In-Progress | Goldenrod Ochre | `#C2A676` | Currently processing         |

### Progress Indicators

```css
.progress-bar {
  background: var(--color-border); /* #E5E5E5 */
  height: 8px;
  border-radius: 4px;
}

.progress-fill {
  background: var(--color-goldenrod); /* #C2A676 */
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease-out;
}
```

### Data Visualization Don'ts

- Never use standard "digital red" (`#FF0000`)—use Burnt Clay
- Never use more than 5 colors in a single chart
- Never use 3D effects on charts
- Never truncate Y-axis to exaggerate trends
- Never omit axis labels or legends

---

## 10. UI Components

### Buttons

**Primary CTA:**

| Property | Value                                                                 |
| -------- | --------------------------------------------------------------------- |
| Shape    | Fully rounded pill (border-radius: 9999px)                            |
| Fill     | Goldenrod Ochre (`#C2A676`)                                           |
| Text     | Deep Charcoal (`#1A1A1A`), Medium weight                              |
| Padding  | 12px 24px                                                             |
| Hover    | Slight lift (translateY: -1px), subtle shadow, 5% brightness increase |
| Active   | No lift, 5% brightness decrease                                       |
| Disabled | 50% opacity, cursor: not-allowed                                      |

**Secondary/Ghost:**

| Property | Value                                                  |
| -------- | ------------------------------------------------------ |
| Shape    | Pill shape                                             |
| Border   | 1px solid (Bone White on dark, Deep Charcoal on light) |
| Fill     | Transparent                                            |
| Hover    | 10% fill of border color                               |

**Danger/Destructive:**

| Property | Value                                   |
| -------- | --------------------------------------- |
| Fill     | Burnt Clay (`#A05040`)                  |
| Text     | Bone White                              |
| Use      | Delete actions, irreversible operations |

### Button Sizes

| Size    | Padding   | Font Size | Min Height |
| ------- | --------- | --------- | ---------- |
| Small   | 8px 16px  | 14px      | 32px       |
| Default | 12px 24px | 16px      | 44px       |
| Large   | 16px 32px | 18px      | 52px       |

### Cards & Containers

**Standard Card:**

```css
.card {
  background: var(--color-white);
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.card:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
}
```

**Glassmorphism (over hero images):**

```css
.glass-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
}
```

**Selected/Active Card:**

```css
.card-selected {
  border: 2px solid var(--color-goldenrod);
  background: rgba(194, 166, 118, 0.05);
}
```

### Form Inputs

| Property       | Value                           |
| -------------- | ------------------------------- |
| Background     | Bone White                      |
| Border         | 1px solid Mist Grey (`#E5E5E5`) |
| Border (focus) | 2px solid Goldenrod Ochre       |
| Border (error) | 2px solid Burnt Clay            |
| Border radius  | 8px                             |
| Padding        | 12px 16px                       |
| Min height     | 44px (touch-friendly)           |

### Icons

**Style:**

- Thin line art (1.5px stroke)
- 20x20px standard (navigation)
- 16x16px inline
- 24x24px emphasis

**Color:**

- Two-tone approach
- Main stroke: Deep Charcoal or Bone White (context-dependent)
- Accent fill: Goldenrod Ochre (small detail element)

**Library:** Lucide React (preferred for consistency)

**Metaphors:**
Use navigational/geometric icons:

- Compasses, waypoints, maps
- Nodes, connections, paths
- Grids, charts, measurements

Avoid generic business icons (briefcases, handshakes, lightbulbs).

### Status Indicators

**Dot Indicators:**

| State   | Style                                    |
| ------- | ---------------------------------------- |
| Success | 8px circle, Sage Wisdom, solid           |
| Warning | 8px circle, Amber Caution, solid         |
| Error   | 8px circle, Burnt Clay, solid            |
| Syncing | 8px circle, Amber Caution, animate-pulse |
| Offline | 8px circle, Slate Horizon, solid         |

---

## 11. Interaction & Motion

### Concept: Wind & Water

Animations should never be "bouncy" or elastic. They should be smooth, easing in and out like water flowing or grass bending in the wind.

### Timing Functions

| Use Case                          | Duration  | Easing      |
| --------------------------------- | --------- | ----------- |
| Micro-interactions (hover, focus) | 150-200ms | ease-out    |
| State transitions                 | 200-300ms | ease-in-out |
| Page transitions                  | 300-400ms | ease-in-out |
| Modal/drawer open                 | 250ms     | ease-out    |
| Modal/drawer close                | 200ms     | ease-in     |

### Standard Transitions

```css
.transition-default {
  transition: all 0.3s ease-out;
}

.transition-color {
  transition:
    color 0.2s ease-out,
    background-color 0.2s ease-out;
}

.transition-transform {
  transition: transform 0.3s ease-out;
}
```

### Interaction Patterns

**Hover States:**

- Do not snap—always transition
- 0.3s ease-out minimum
- Subtle lift or color shift

**Page Loads:**

- Elements drift in from bottom (20px translateY)
- Soft fade-in (opacity 0 → 1)
- Stagger child elements by 50-100ms

**Parallax:**

- Very subtle (0.1-0.3 factor)
- Background moves slower than foreground
- Creates depth without motion sickness
- Respect `prefers-reduced-motion`

### Motion Accessibility

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 12. Accessibility

### Standards

All interfaces must meet **WCAG 2.1 AA** at minimum, with AAA as the target for critical flows.

### Color & Contrast

- **Body text:** Minimum 4.5:1 contrast ratio
- **Large text (24px+):** Minimum 3:1 contrast ratio
- **UI components:** Minimum 3:1 against adjacent colors
- **Never use color alone** to convey information—pair with icons, text, or patterns

### Focus States

Every interactive element must have a visible focus indicator:

```css
:focus-visible {
  outline: 2px solid var(--color-goldenrod);
  outline-offset: 2px;
}
```

### Keyboard Navigation

- All interactive elements reachable via Tab key
- Logical tab order following visual hierarchy
- Escape key closes modals/dropdowns
- Arrow keys navigate within components (menus, tabs)
- Enter/Space activates buttons and links

### Semantic HTML

- Use `<button>` for actions, `<a>` for navigation
- Use heading hierarchy (`h1` → `h6`) correctly
- One `<h1>` per page
- Use `<nav>`, `<main>`, `<aside>`, `<footer>` landmarks

### ARIA Usage

- Use ARIA only when semantic HTML is insufficient
- Always test with actual screen readers
- Common patterns:
  - `aria-expanded` for accordions/dropdowns
  - `aria-label` for icon-only buttons
  - `aria-live` for dynamic content updates
  - `role="alert"` for error messages

### Touch Targets

Minimum touch target size: **44x44px**

### Factory Floor Considerations

For Factory-Compass and manufacturing interfaces:

- Higher contrast ratios for varied lighting conditions
- Larger touch targets for gloved operation
- Audio feedback options for noisy environments
- Simple, scannable layouts for quick decisions

---

## 13. Responsive Design

### Breakpoints

| Name   | Min Width | Target Devices              |
| ------ | --------- | --------------------------- |
| Mobile | 0         | Phones                      |
| sm     | 640px     | Large phones, small tablets |
| md     | 768px     | Tablets                     |
| lg     | 1024px    | Small laptops               |
| xl     | 1280px    | Desktops                    |
| 2xl    | 1400px    | Large desktops              |

### Mobile-First Approach

Always start with mobile styles, then enhance for larger screens:

```css
.container {
  padding: 16px;
}

@media (min-width: 768px) {
  .container {
    padding: 24px;
  }
}

@media (min-width: 1024px) {
  .container {
    padding: 32px;
  }
}
```

### Responsive Patterns

**Grid Columns:**

- Mobile: 1 column
- Tablet (md): 2 columns
- Desktop (lg): 3-4 columns

**Navigation:**

- Mobile: Hamburger menu with slide-out drawer
- Tablet: Collapsible sidebar
- Desktop: Full sidebar (260px)

**Typography Scaling:**

- Mobile: Base size 16px
- Desktop: Consider 18px base for large screens

### Content Priority

On mobile, prioritize:

1. Primary action/CTA
2. Key information
3. Navigation access
4. Secondary content

---

## 14. Product-Specific Guidelines

### Compass-Initiative (Free Knowledge Hub)

**Tone:** Welcoming, educational, encouraging
**Audience:** Beginners to practitioners, all industries

| Aspect         | Guideline                                              |
| -------------- | ------------------------------------------------------ |
| **Voice**      | More approachable, patient explanations                |
| **Complexity** | Hide advanced features, surface learning paths         |
| **CTAs**       | "Start Learning", "Join Community", "Get Certified"    |
| **Imagery**    | Diverse people, collaborative scenes, growth metaphors |

### Factory-Compass (Manufacturing)

**Tone:** Direct, operational, data-driven
**Audience:** Operations managers, floor workers, engineers

| Aspect            | Guideline                                                 |
| ----------------- | --------------------------------------------------------- |
| **Voice**         | Concise, action-oriented, metric-focused                  |
| **UI Density**    | Higher—dashboards, real-time data, KPIs                   |
| **Accessibility** | Extra contrast for factory lighting, larger touch targets |
| **CTAs**          | "View Constraints", "Update Status", "Flag Issue"         |
| **Imagery**       | Flow diagrams, constraint visualizations, equipment       |

### Marketing Module (Brand Development)

**Tone:** Creative, guiding, brand-focused
**Audience:** Business owners, marketing teams, entrepreneurs

| Aspect         | Guideline                                              |
| -------------- | ------------------------------------------------------ |
| **Voice**      | Encouraging, creative, strategic                       |
| **UI Density** | Medium—wizard flows, brand previews, asset galleries   |
| **CTAs**       | "Build Your Brand", "Generate Options", "Export Guide" |
| **Imagery**    | Brand examples, color palettes, typography specimens   |

### Compass-Forge (AI Development)

**Tone:** Technical, powerful, precise
**Audience:** Developers, AI specialists, power users

| Aspect         | Guideline                                   |
| -------------- | ------------------------------------------- |
| **Voice**      | Technical accuracy, direct communication    |
| **UI Density** | High—code views, configuration panels, logs |
| **Dark Mode**  | Default or prominent option                 |
| **CTAs**       | "Deploy Agent", "Configure", "View Logs"    |
| **Imagery**    | Minimal—focus on data and interfaces        |

### Archon (Knowledge Management)

**Tone:** Technical, integration-focused
**Audience:** Developers, AI IDE users

| Aspect         | Guideline                                             |
| -------------- | ----------------------------------------------------- |
| **Voice**      | Precise, documentation-style                          |
| **UI Density** | High—knowledge graphs, search results, configurations |
| **Theme**      | Dark mode with accent colors                          |
| **CTAs**       | "Search Knowledge", "Add Source", "Configure MCP"     |

### Services Division (Consulting & Agency)

**Tone:** Professional, partnership-oriented
**Audience:** Business leaders, decision-makers

| Aspect        | Guideline                                                       |
| ------------- | --------------------------------------------------------------- |
| **Voice**     | Consultative, results-focused, "life partner" positioning       |
| **Materials** | Print-ready, presentation-quality                               |
| **CTAs**      | "Schedule Consultation", "View Case Studies", "Partner With Us" |
| **Imagery**   | Results, transformation stories, team collaboration             |

---

## 15. Implementation Reference

### Tech Stack

Based on `/docs/standards/tech-stack.md`:

| Category             | Technology                                |
| -------------------- | ----------------------------------------- |
| **Databases**        | PostgreSQL, Supabase (preferred), MongoDB |
| **Vector DB**        | PostgreSQL + PGVector, Qdrant, Pinecone   |
| **Graph DB**         | Neo4j, FalkorDB                           |
| **Cache**            | Redis                                     |
| **API**              | FastAPI (Python)                          |
| **Auth**             | Zitadel (self-hosted, unified SSO)        |
| **Frontend**         | React, Next.js                            |
| **Components**       | Shadcn, Radix UI                          |
| **State**            | TanStack Query v5                         |
| **Styling**          | Tailwind CSS                              |
| **AI Framework**     | Pydantic AI, LangGraph                    |
| **Observability**    | Langfuse, Grafana, Prometheus, Sentry     |
| **Testing**          | Pytest (Python), Jest (TypeScript)        |
| **Containerization** | Docker, Kubernetes                        |

> **Version Policy:** See `/docs/standards/tech-stack.md` for detailed version requirements and update cadence. Generally: use latest stable major versions; security patches applied within 30 days; major upgrades evaluated quarterly.

### Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Primary
        charcoal: "#1A1A1A",
        cream: "#F7F5F0",
        goldenrod: "#C2A676",
        // Secondary
        sage: "#4A5D4E",
        slate: "#5C6B7F",
        // Utility
        "burnt-clay": "#A05040",
        "mist-grey": "#E5E5E5",
        "amber-caution": "#D4A84B",
        // Logo
        "logo-gold": "#BEA16F",
        "logo-gold-light": "#BEA272",
      },
      fontFamily: {
        headline: ["Playfair Display", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      maxWidth: {
        narrow: "640px",
        content: "1024px",
        wide: "1280px",
        full: "1400px",
      },
    },
  },
};
```

### Component Libraries

| Library             | Purpose               |
| ------------------- | --------------------- |
| **Radix UI**        | Accessible primitives |
| **Shadcn/ui**       | Pre-built components  |
| **Lucide React**    | Icon library          |
| **React Hook Form** | Form handling         |
| **Zod**             | Schema validation     |

### File Organization

```text
/components
  /ui           # Shared UI components
  /layouts      # Page layouts
  /features     # Feature-specific components
/styles
  /globals.css  # CSS custom properties
/lib
  /utils        # Utility functions
```

---

## 16. Do's and Don'ts

### Do

- Let data lead visual decisions
- Use whitespace generously (Space = Luxury)
- Keep animations smooth and purposeful
- Test with real users and assistive technology
- Maintain ruthless consistency across products
- Question every element's purpose
- Treat logo source files as canonical; never recreate
- Respect the clear space around logos
- Adapt tone to product context while maintaining core voice

### Don't

- Avoid bouncy/elastic animations
- Avoid decorative elements without function
- Avoid harsh digital red; use Burnt Clay
- Avoid sacrificing accessibility for aesthetics
- Avoid generic stock photography
- Avoid neglecting mobile users
- Avoid jargon without explanation
- Avoid complexity without clear benefit
- Avoid mixing logo variations inappropriately
- Avoid using logo colors for body text
- Avoid overlooking product-specific accessibility needs (e.g., factory lighting)

---

## Version History

| Version | Date          | Changes                                                                                                                                                                 |
| ------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.0     | December 2024 | Added logo specifications from compass-svg.svg, brand architecture, product-specific guidelines, updated tech stack from /docs/standards/, removed .agent-os references |
| 3.0     | December 2024 | Added typography scale, spacing system, accessibility standards, responsive guidelines                                                                                  |
| 2.0     | November 2024 | Initial comprehensive style guide                                                                                                                                       |
| 1.0     | October 2024  | Brand concept definition                                                                                                                                                |

---

## Resources

### Logo Files

- **Source:** `/marketing/compass-svg.svg` (full-color master)
- **Derived:** Create monochrome versions as needed

### Internal Documentation

- **Tech Stack:** `/docs/standards/tech-stack.md`
- **Monitoring:** `/docs/standards/monitoring-observability-strategy.md`

### External Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Radix UI Documentation](https://www.radix-ui.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Inter Font](https://rsms.me/inter/)
- [Playfair Display](https://fonts.google.com/specimen/Playfair+Display)
- [Lucide Icons](https://lucide.dev/)
