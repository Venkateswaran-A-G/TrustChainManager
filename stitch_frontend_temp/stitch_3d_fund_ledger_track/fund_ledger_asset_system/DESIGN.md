---
name: Fund Ledger Asset System
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f4'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#514345'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f0f1f1'
  outline: '#837375'
  outline-variant: '#d6c2c4'
  surface-tint: '#864e5a'
  primary: '#864e5a'
  on-primary: '#ffffff'
  primary-container: '#ffb7c5'
  on-primary-container: '#7b4551'
  inverse-primary: '#fbb3c1'
  secondary: '#006970'
  on-secondary: '#ffffff'
  secondary-container: '#00eefc'
  on-secondary-container: '#00686f'
  tertiary: '#5e5e5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#cacaca'
  on-tertiary-container: '#555555'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9df'
  primary-fixed-dim: '#fbb3c1'
  on-primary-fixed: '#360c19'
  on-primary-fixed-variant: '#6b3743'
  secondary-fixed: '#7df4ff'
  secondary-fixed-dim: '#00dbe9'
  on-secondary-fixed: '#002022'
  on-secondary-fixed-variant: '#004f54'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474747'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: 0.1em
  data-display:
    fontFamily: Work Sans
    fontSize: 20px
    fontWeight: '500'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 40px
  gutter: 24px
  element-gap: 16px
  section-margin: 80px
---

## Brand & Style

The visual identity of this design system centers on making the complex world of finance feel tangible, approachable, and premium. It moves away from the cold, spreadsheet-heavy aesthetics of traditional banking toward a tactile, immersive 3D environment. 

The style is a sophisticated blend of **Claymorphism** and **Glassmorphism**. Key elements appear as soft, 3D volumes—mimicking physical objects—while navigation and secondary containers utilize frosted glass effects to maintain a sense of lightness and digital sophistication. This design system evokes a feeling of calm control, transforming financial tracking into an engaging, sensory experience for high-net-worth users who value both modern technology and high-end aesthetics.

## Colors

The palette balances soft, "edible" pastels with deep, authoritative neutrals to ensure the application feels professional yet warm. 

- **Primary (Soft Peach):** Used for primary actions, success states, and the dominant 3D "clay" elements. It provides a human, welcoming touch.
- **Secondary (Vibrant Mint):** Utilized for growth indicators, highlights, and interactive data points. Its high saturation provides a modern tech contrast to the softer peach.
- **Deep Charcoal:** The primary color for text and structural borders, ensuring high legibility and a grounded, premium "editorial" feel.
- **Neutral White:** Acts as the clean canvas, providing the necessary whitespace for 3D elements to breathe and cast soft, ambient shadows.

## Typography

This design system utilizes **Manrope** as the primary typeface for its geometric yet warm character. Its rounded terminals perfectly complement the claymorphic UI elements. Headlines should be set with tight tracking and heavy weights to emphasize the premium, modern aesthetic.

For financial data, figures, and technical labels, **Work Sans** is used to provide a more industrial, reliable feel. This distinction ensures that while the interface is soft and approachable, the data remains crisp, legible, and authoritative. All caps are reserved for small labels to create an "architectural" hierarchy.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy to provide the structure necessary for financial reporting, but it is wrapped in generous, "airy" margins to maintain the immersive 3D feel. 

- **Grid Model:** A 12-column grid with wide gutters (24px) allows for complex data visualization while preventing visual clutter.
- **Rhythm:** Spacing follows an 8px base unit. Larger "safe zones" (80px+) are used between major sections to prevent the 3D elements from feeling cramped.
- **Immersion:** Key widgets and 3D objects often "float" over the background with staggered vertical offsets, breaking the rigid horizontal lines usually found in finance.

## Elevation & Depth

Depth is the defining characteristic of this design system. It is achieved through three specific layers:

1.  **The Base Layer:** A clean, neutral white or very light peach-tinted background.
2.  **The Glass Layer:** Navigation bars and secondary widgets use a high-refraction background blur (20px-30px) with a semi-transparent white stroke (1px) to simulate "frosted glass" floating above the base.
3.  **The Clay Layer:** Interactive components (buttons, toggles, cards) use "Claymorphism." This involves a combination of soft outer shadows (large blur, low opacity) and multiple inner shadows (one light source from top-left, one dark from bottom-right) to create a matte, volumetric 3D effect.

Shadows should never be pure black; they are always tinted with the primary or secondary brand colors to keep the palette vibrant and "alive."

## Shapes

The shape language is consistently soft and organic. Sharp corners are avoided to maintain the "approachable" brand pillar.

- **Primary Elements:** Standard cards and buttons use a 1rem (16px) radius to create a friendly, pebble-like appearance.
- **Large Containers:** Dashboard sections and main view wrappers use a 1.5rem (24px) radius.
- **Interactive Accents:** Form inputs and small badges utilize pill-shaped (fully rounded) corners to differentiate them from the structural containers.
- **3D Volume:** The "depth" of shapes is reinforced by the inner shadows mentioned in the Elevation section, giving the impression that elements can be physically pressed or manipulated.

## Components

### Buttons
Primary buttons are "Clay-style." They feature a soft #FFB7C5 fill with a subtle 3D inner-glow effect. On hover, the button should appear to "depress" slightly by reducing the outer shadow and increasing the inner shadow intensity.

### Cards
Cards are the primary container for financial data. They use the Glassmorphism style: a white fill at 60% opacity with a heavy backdrop blur. A thin, 1px solid white border provides definition against the 3D elements behind them.

### Input Fields
Inputs are "recessed" into the UI. Instead of a standard border, they use a soft inner shadow to look like they are carved into the surface. Focused states use a secondary color (#00F0FF) outer glow.

### Chips & Tags
Chips are pill-shaped and use a low-opacity version of the Primary or Secondary colors. They act as soft accents for categorizing ledger entries.

### Financial Graphs
Charts should utilize soft gradients instead of solid lines. Use the Secondary (Mint) color for positive trends and a muted variant of the Charcoal for negative or neutral trends, ensuring the 3D "volumetric" style is maintained even in data visualizations.

### The "Ledger Sphere"
A unique component for this design system is a 3D glass sphere that visualizes total net worth. It should use refractive gradients and float at the top of the dashboard, reacting subtly to mouse movement to enhance the immersive 3D feel.