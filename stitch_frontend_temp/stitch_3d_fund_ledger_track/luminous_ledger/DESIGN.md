---
name: Luminous Ledger
colors:
  surface: '#101415'
  surface-dim: '#101415'
  surface-bright: '#363a3b'
  surface-container-lowest: '#0b0f10'
  surface-container-low: '#191c1e'
  surface-container: '#1d2022'
  surface-container-high: '#272a2c'
  surface-container-highest: '#323537'
  on-surface: '#e0e3e5'
  on-surface-variant: '#d6c2c4'
  inverse-surface: '#e0e3e5'
  inverse-on-surface: '#2d3133'
  outline: '#9e8c8f'
  outline-variant: '#514345'
  surface-tint: '#fbb3c1'
  primary: '#ffdee3'
  on-primary: '#50212d'
  primary-container: '#ffb7c5'
  on-primary-container: '#7b4551'
  inverse-primary: '#864e5a'
  secondary: '#4de082'
  on-secondary: '#003919'
  secondary-container: '#00b55d'
  on-secondary-container: '#003e1c'
  tertiary: '#dfe6ff'
  on-tertiary: '#283044'
  tertiary-container: '#c2cae4'
  on-tertiary-container: '#4d556b'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffd9df'
  primary-fixed-dim: '#fbb3c1'
  on-primary-fixed: '#360c19'
  on-primary-fixed-variant: '#6b3743'
  secondary-fixed: '#6dfe9c'
  secondary-fixed-dim: '#4de082'
  on-secondary-fixed: '#00210c'
  on-secondary-fixed-variant: '#005227'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#101415'
  on-background: '#e0e3e5'
  surface-variant: '#323537'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.3'
  body-base:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin: 32px
---

## Brand & Style
The design system projects an aura of high-tech financial precision blended with futuristic aesthetics. It is designed for asset managers who require clarity and professional rigor but appreciate a sophisticated, forward-leaning interface. 

The style merges **Glassmorphism** with **Claymorphism**, creating a tactile "physical digital" environment. Surfaces appear as thick, translucent panes with soft, rounded volume, while accents utilize high-luminosity neon glows to draw attention to critical financial data. The emotional response is one of security, innovation, and immense depth.

## Colors
The palette is rooted in a deep, cosmic foundation. The background utilizes a near-black charcoal to provide maximum contrast for the neon accents. 

- **Primary (Peach - #FFB7C5):** Used for primary calls to action and critical growth indicators. In this system, it is often paired with an outer glow (bloom) to simulate a light-emitting diode.
- **Secondary (Mint - #4ADE80):** Represents liquidity, positive flow, and active status. It is tuned for high visibility against the slate background.
- **Neutrals:** Range from deep slate for layering to high-contrast silver and white for legible typography.

## Typography
This design system utilizes **Manrope** for its geometric balance and modern professional feel. 

Typography is strictly tiered to ensure financial data is digestible. Headlines use heavier weights (700-800) to anchor the page, while body text maintains a silver-white (#E2E8F0) tone to reduce eye strain against the dark background. Captions and labels use uppercase tracking to create a technical, "ledger-like" appearance.

## Layout & Spacing
The layout follows a **12-column fluid grid** with generous internal padding to support the "breathing room" required by glassmorphic elements. 

Spacing is governed by an 8px linear scale. Large-scale containers use `lg` (48px) spacing to maintain the premium, spacious feel of an executive dashboard. Gutters are kept wide at 24px to prevent the soft shadows of cards from overlapping awkwardly, ensuring each asset class or data module feels like a distinct, floating object.

## Elevation & Depth
Depth is the defining characteristic of this design system. It is achieved through three specific layers:

1.  **The Canvas:** The deepest layer (#020617), acting as an infinite void.
2.  **The Glass Layer:** Semi-transparent containers with a `backdrop-filter: blur(20px)`. These feature a 1px inner border (top-left) in a lighter slate to simulate the edge of the glass catching light.
3.  **The Clay Layer:** Active elements (like buttons) use an inner shadow and a subtle outer glow. This creates a "squishy" but high-tech look—soft to the touch but illuminated from within.

Shadows are not black; they are tinted with the primary or secondary accent colors at very low opacities to create an "ambient light" effect.

## Shapes
A "Rounded" philosophy is applied to mirror the claymorphic aesthetic. 

Standard components use a 0.5rem (8px) radius, but primary cards and containers use `rounded-xl` (1.5rem / 24px) to emphasize the soft, organic nature of the glass panels. Buttons and interactive chips are often fully rounded (pill-shaped) to distinguish them from structural data containers.

## Components
- **Buttons:** Primary buttons use a solid Peach (#FFB7C5) fill with a 15px soft glow of the same color. Text is set in the darkest charcoal for maximum contrast.
- **Glass Cards:** High-level asset summaries reside in cards with a `0.6` opacity slate background and a 1px stroke of `white/10%`.
- **Inputs:** Fields are dark, recessed wells using an inner shadow to appear "carved" into the glass surface. The focus state triggers a Mint (#4ADE80) outer neon glow.
- **Data Visualizations:** Charts use gradient strokes (e.g., Peach to Transparent) with an underlying glow to make the "ledger lines" appear as if they are floating in 3D space.
- **Chips/Badges:** Small, high-contrast indicators for "Buy," "Sell," or "Hold," utilizing the secondary mint and primary peach colors as text accents against a dark, blurred background.