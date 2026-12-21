# Color Palette Reference - Minimalist Professional Portfolio

## Primary Color Palette

### Background Colors
```scss
$default-section-background: #F8F7F4;  // Warm off-white - Main background
$light: #FFFFFF;                        // Pure white - Cards and contrast areas
$nav-background: #252525;               // Charcoal - Navigation/sidebar background
```

### Text Colors
```scss
$text-default-color: #252525;           // Charcoal - Primary text
$light-6: #777777;                      // Soft gray - Secondary text
$light-7: #5A5A5A;                      // Dark gray - Tertiary text
```

### Accent Colors
```scss
$primary: #A68A64;                      // Muted beige/gold - Primary accent
$success: #6B9080;                      // Sage green - Success states
$danger: #C97C5D;                       // Terracotta - Error/danger states
```

### Border & Divider Colors
```scss
$light-3: #E5E2DC;                      // Subtle gray beige - Borders
$light-4: #D1CCC2;                      // Light warm gray - Dividers/lines
```

## Usage Guide

### When to Use Each Color

#### #F8F7F4 - Background
- Main page background
- Section backgrounds
- Large content areas

#### #FFFFFF - Pure White
- Card backgrounds
- Modal backgrounds
- Input fields
- Contrast areas against #F8F7F4

#### #252525 - Charcoal
- Headings (H1-H6)
- Body text
- Primary content
- Navigation background

#### #777777 - Soft Gray
- Secondary text
- Descriptions
- Meta information
- Placeholder text

#### #A68A64 - Accent
- Call-to-action buttons
- Links (default state)
- Active navigation items
- Highlights and emphasis
- Icons (primary)

#### #E5E2DC - Border
- Card borders
- Input borders
- Dividers
- Timeline borders

#### #D1CCC2 - Lines
- Timeline lines
- Separator lines
- Background lines

## Color Combinations

### High Contrast (Accessibility)
```
Text: #252525
Background: #FFFFFF
Ratio: ~15:1
```

### Medium Contrast
```
Text: #777777
Background: #F8F7F4
Ratio: ~4.5:1
```

### Accent Combinations
```
Primary: #A68A64
On White: #FFFFFF
On Dark: #252525
```

## Light Shades Palette

```scss
$light-1: #FFFFFF;    // Pure white
$light-2: #F8F7F4;    // Warm off-white
$light-3: #E5E2DC;    // Border gray
$light-4: #D1CCC2;    // Divider gray
$light-5: #9B9589;    // Medium gray
$light-6: #777777;    // Soft gray
$light-7: #5A5A5A;    // Dark gray
```

## Navigation Palette

```scss
$nav-background: #252525;              // Charcoal background
$nav-selected: #A68A64;                // Active item accent
$nav-hover: lighten(#A68A64, 10%);    // Hover state
$nav-contrast: #FFFFFF;                // Text color
```

## Bootstrap Color Overrides

```scss
$primary: #A68A64;    // Changed from #7e45dc
$dark: #252525;       // Changed from #212529
$success: #6B9080;    // Changed from #06c203
$danger: #C97C5D;     // Changed from #d91c1c
$light: #FFFFFF;      // Changed from #fcfcfc
```

## Design System Notes

### Color Psychology
- **#F8F7F4 (Warm Off-White)**: Creates a soft, welcoming, and sophisticated atmosphere
- **#252525 (Charcoal)**: Professional, modern, easier on eyes than pure black
- **#A68A64 (Beige/Gold)**: Warm, trustworthy, premium feel
- **#777777 (Soft Gray)**: Subtle, non-distracting for secondary content

### Best Practices
1. Use `#252525` for all primary text instead of pure black
2. Use `#777777` for secondary text and descriptions
3. Use `#A68A64` sparingly for accents and CTAs
4. Maintain minimum 4.5:1 contrast ratio for accessibility
5. Use `#FFFFFF` cards on `#F8F7F4` backgrounds for subtle elevation

### Accessibility
- Primary text (#252525) on white: AAA compliant
- Secondary text (#777777) on white: AA compliant
- Accent (#A68A64) on white: AA compliant for large text
- Always test with actual content

## CSS Variables (Future Enhancement)

Consider converting to CSS custom properties:

```css
:root {
  --color-background: #F8F7F4;
  --color-surface: #FFFFFF;
  --color-text-primary: #252525;
  --color-text-secondary: #777777;
  --color-accent: #A68A64;
  --color-border: #E5E2DC;
  --color-divider: #D1CCC2;
  --color-success: #6B9080;
  --color-danger: #C97C5D;
}
```

## Figma/Design Export

Recommended layer naming:
- Background/Surface → `#F8F7F4` / `#FFFFFF`
- Text/Primary → `#252525`
- Text/Secondary → `#777777`
- Accent/Primary → `#A68A64`
- Border/Default → `#E5E2DC`
- Border/Line → `#D1CCC2`
