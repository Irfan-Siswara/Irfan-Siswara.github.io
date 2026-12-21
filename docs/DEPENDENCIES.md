# Dependencies

## Important Dependencies

| Dependency | Version | Purpose |
|-----------|---------|---------|
| `vue` | 3 | Core framework (Composition API) |
| `vite` | 6 | Build tool and dev server |
| `@vitejs/plugin-vue` | - | Vite plugin for Vue 3 |
| `bootstrap` | 5 | CSS framework for styling |
| `@fortawesome/fontawesome-free` | 6 | Icon library (Font Awesome) |
| `primeicons` | - | Additional icon set (PrimeIcons) |
| `chart.js` | - | Charting library for skills visualization |
| `swiper` | - | Touch slider/carousel component |
| `emailjs-com` | - | Client-side email service for contact form |
| `vue-router` | - | Installed but NOT used (hash-based navigation instead) |

## Purpose of Each Dependency

### Core Framework
- **vue** — Vue 3 with Composition API. The core framework for building the user interface.

### Build Tool
- **vite** — Fast build tool and development server with hot module replacement.
- **@vitejs/plugin-vue** — Vite plugin that enables Vue 3 single-file component support.

### Styling
- **bootstrap** — Bootstrap 5 CSS framework for responsive layout and components.
- **SCSS** — Sass CSS preprocessor with Bootstrap variable overrides.

### Icons
- **@fortawesome/fontawesome-free** — Font Awesome 6 free icons used throughout the UI.
- **primeicons** — PrimeIcons icon set used as fallback icons in portfolio items.

### Charts
- **chart.js** — Charting library used for skills visualization (proficiency charts).

### Carousel
- **swiper** — Touch slider library used for carousel/slider components.

### Email
- **emailjs-com** — Client-side email service for the contact form. No backend required.

### Unused
- **vue-router** — Installed but not used. The application uses hash-based navigation via LocationManager instead.

## Internal and External Integrations

### Internal Integrations
- **JSON data files** — All content is loaded from `public/data/` JSON files
- **SCSS stylesheets** — Styling via `src/vue/scss/_variables.scss` and component styles
- **Image assets** — Logos and project images in `public/images/`

### External Integrations
- **EmailJS** — Contact form email delivery (client-side, no backend)
- **Analytics endpoint** — `https://admin.ryanbalieiro.com/api/analytics/mock` (mock analytics)
- **GitHub Pages** — Deployment target for static site hosting

## No Backend Dependencies

The application has no backend dependencies:
- No Node.js server
- No database
- No API server
- No authentication service

## Package Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite` | Start development server |
| `build` | `vite build` | Build for production |
| `preview` | `vite preview` | Preview production build |
| `deploy` | `gh-pages -d dist` | Deploy to GitHub Pages |
| `resume:clear` | - | Clear resume data (custom script) |