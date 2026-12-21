# Customization Guide - Minimalist Professional Portfolio

## Quick Customization Reference

### Mengubah Warna Accent

**Location:** `src/scss/_variables.scss`

```scss
// Current: Muted beige/gold
$primary: #A68A64;

// Alternatives:
// Navy Blue Professional: #2C5F7C
// Burgundy Professional: #8B4F5A
// Forest Green: #5A7C5F
// Slate Blue: #6B7C9B
```

### Mengubah Background Color

**Location:** `src/scss/_variables.scss`

```scss
// Current: Warm off-white
$default-section-background: #F8F7F4;

// Alternatives:
// Cool white: #F7F9FB
// Warmer beige: #FAF8F5
// Light gray: #F5F5F5
```

### Mengubah Typography

**Location:** `src/scss/_variables.scss`

```scss
// Current fonts
$font-family-base: 'Inter', 'Archivo', ...;
$font-family-headings: 'Archivo', 'Inter', ...;

// Alternative combinations:
// Serif elegant: 'Crimson Text', 'Open Sans'
// Modern tech: 'Space Grotesk', 'Inter'
// Classic: 'Playfair Display', 'Source Sans Pro'
```

**Don't forget to update Google Fonts in `index.html`**

### Mengubah Border Radius

**Location:** `src/scss/_variables.scss`

```scss
// Current: Subtle rounded
$default-border-radius: 8px;

// Alternatives:
// Sharp: 4px
// More rounded: 12px
// Very rounded: 16px
```

### Mengubah Shadow Intensity

**Location:** `src/scss/_layout.scss`

```scss
// Current: Very subtle
.trace-shadow {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
}

// More prominent:
.trace-shadow {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.08);
}

// Barely visible:
.trace-shadow {
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02);
}
```

### Mengubah Line Height (Keterbacaan)

**Location:** `src/scss/_typography.scss`

```scss
// Current: Comfortable reading
p {
    line-height: 1.65;
}

// Tighter (more compact):
p {
    line-height: 1.5;
}

// Looser (more spacious):
p {
    line-height: 1.8;
}
```

### Mengubah Heading Weights

**Location:** `src/scss/_typography.scss`

```scss
// Current: Bold headings
h1, h2: font-weight: 700
h3-h6: font-weight: 600

// Lighter (more minimalist):
h1, h2: font-weight: 600
h3-h6: font-weight: 500

// Bolder (more impactful):
h1, h2: font-weight: 800
h3-h6: font-weight: 700
```

## Color Palette Presets

### Preset 1: Cool Professional (Blue-Gray)
```scss
$primary: #5B7C99;                    // Slate blue
$default-section-background: #F7F9FB; // Cool white
$text-default-color: #2C3E50;         // Dark blue-gray
```

### Preset 2: Warm Earthy (Current)
```scss
$primary: #A68A64;                    // Muted beige/gold
$default-section-background: #F8F7F4; // Warm off-white
$text-default-color: #252525;         // Charcoal
```

### Preset 3: Elegant Dark
```scss
$primary: #C4A77D;                    // Gold
$default-section-background: #FAFAF9; // Off-white
$text-default-color: #1A1A1A;         // Near black
```

### Preset 4: Modern Tech
```scss
$primary: #6366F1;                    // Indigo
$default-section-background: #FAFAFA; // Neutral gray
$text-default-color: #18181B;         // Zinc dark
```

## Typography Presets

### Preset 1: Modern Professional (Current)
```html
<!-- index.html -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Archivo:wght@400;500;600;700&display=swap">
```
```scss
/* _variables.scss */
$font-family-base: 'Inter', 'Archivo', ...;
$font-family-headings: 'Archivo', 'Inter', ...;
```

### Preset 2: Classic Serif
```html
<link href="https://fonts.googleapis.com/css2?family=Crimson+Text:wght@400;600;700&family=Open+Sans:wght@400;500;600&display=swap">
```
```scss
$font-family-base: 'Open Sans', sans-serif;
$font-family-headings: 'Crimson Text', serif;
```

### Preset 3: Tech Modern
```html
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap">
```
```scss
$font-family-base: 'Inter', sans-serif;
$font-family-headings: 'Space Grotesk', sans-serif;
```

## Testing Your Changes

After making changes:

1. **Check compilation:**
   ```bash
   npm run build
   ```

2. **Test in development:**
   ```bash
   npm run dev
   ```

3. **Test responsive:**
   - Desktop: 1920px+
   - Tablet: 768px - 1024px
   - Mobile: 375px - 767px

4. **Test accessibility:**
   - Check contrast ratios at [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
   - Minimum 4.5:1 for normal text
   - Minimum 3:1 for large text

## Best Practices

1. **Always test on multiple screen sizes** after color changes
2. **Maintain consistent color temperature** (warm or cool throughout)
3. **Keep accent color usage minimal** (5-10% of interface)
4. **Ensure text remains readable** on all backgrounds
5. **Test print styles** if resume will be printed

## Revert to Original

Jika ingin kembali ke desain original, restore files from git:

```bash
git checkout src/scss/_variables.scss
git checkout src/scss/_typography.scss
git checkout src/scss/_layout.scss
git checkout index.html
```

## Need Help?

Refer to:
- `BEAUTIFICATION_CHANGELOG.md` - Complete list of changes
- `COLOR_PALETTE_REFERENCE.md` - Color system documentation
- Bootstrap SCSS documentation - [getbootstrap.com](https://getbootstrap.com/docs/5.2/customize/sass/)
