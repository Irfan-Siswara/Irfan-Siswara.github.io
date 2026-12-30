# Development Guide

## Installation Instructions

### Prerequisites

- Node.js (LTS version recommended)
- npm or yarn package manager

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Irfan-Siswara/Irfan-Siswara.github.io.git
   cd Irfan-Siswara.github.io
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the application at `http://localhost:5173` (or the port shown in terminal)

## Development Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Vite + local Node AI backend concurrently |
| `npm run build` | Build static frontend for production (outputs to `dist/`) |
| `npm run preview` | Preview production build locally |
| `npm run server` | Run local Node AI backend (`server.js`) |
| `npm run cf:dev` | Run Cloudflare Worker locally (`wrangler dev`) |
| `npm run cf:deploy` | Deploy AI chatbot Worker to Cloudflare |
| `npm run deploy` | Deploy `dist/` to GitHub Pages (`gh-pages -d dist`) |
| `npm run test:chat` | Run chatbot and Worker unit tests |
| `npm run test:telegram` | Test Telegram logging setup |
| `npm run resume:clear` | Clear resume data (custom script) |

## Project Conventions

### JSON Data Files
- All content files must have both `id` and `en` locale blocks
- Use kebab-case for file names
- Image paths are relative to `public/` (e.g., `images/places/logo-xxx.png`)
- If `img` is null, `fallbackFaIcon` is used instead

### Vue Components
- PascalCase file names (e.g., `SectionBody.vue`)
- `<script setup>` with Composition API
- Consume injected state via `inject()`
- No props for most article components (they consume injected state)

### Styling
- SCSS with Bootstrap 5 overrides in `src/vue/scss/_variables.scss`
- Component-scoped styles where needed
- Responsive design with dynamic breakpoint mixins

### Navigation
- Hash-based navigation (no Vue Router)
- URL hash determines active section (e.g., `#experience`)
- Presentation mode: ONE_AT_ONCE (mobile), ALL_AT_ONCE (desktop)

## How to Add a New Page

1. Add the section definition to `public/data/sections.json`
2. Create the section data file in `public/data/sections/` (e.g., `new-section.json`)
3. Add bilingual (id/en) content to the new JSON file
4. The section will automatically appear in navigation
5. Create an Article component if a new article type is needed
6. Add the component mapping to `ARTICLES_MAP` in `SectionBody.vue`

## How to Create a Component

1. Create the component file in the appropriate folder:
   - Sections: `src/vue/components/sections/`
   - Navigation: `src/vue/components/navigation/`
   - Shared: `src/vue/components/shared/`
2. Use PascalCase naming (e.g., `MyComponent.vue`)
3. Use `<script setup>` with Composition API
4. Consume injected state from managers (DataManager, LanguageManager, LocationManager, etc.)
5. Export the component for use in SectionBody.vue ARTICLES_MAP (if it's an article component)

## How to Integrate a New API

**Note:** This application is designed to be backend-free. All data comes from local JSON files.

If you need to add external data:

1. Create a new composable in `src/composables/` (e.g., `api.js`)
2. Use `fetch()` to call the external API
3. Provide the data via a new manager component or inject it directly
4. Update components to consume the new data
5. Consider CORS and error handling

For contact form integration, use EmailJS (already configured in `src/composables/emails.js`).

## Troubleshooting Common Issues

### Issue: JSON data not loading
**Cause:** Incorrect file path or malformed JSON
**Fix:** Verify the file exists in `public/data/` and validate JSON syntax

### Issue: Section not appearing in navigation
**Cause:** Section not defined in `public/data/sections.json`
**Fix:** Add the section to `sections.json` with proper ID and type

### Issue: Images not displaying
**Cause:** Incorrect image path or missing image file
**Fix:** Verify image exists in `public/images/` and path is relative to `public/`

### Issue: Language not switching
**Cause:** localStorage issue or missing locale block
**Fix:** Verify both `id` and `en` locales exist in content files; clear localStorage

### Issue: Build fails
**Cause:** SCSS syntax error or missing dependency
**Fix:** Run `npm install` to restore dependencies; check SCSS syntax in `_variables.scss`

### Issue: Contact form not sending
**Cause:** EmailJS configuration missing or invalid
**Fix:** Verify `public/data/sections/contact.json` has valid EmailJS credentials

### Issue: Navigation not working
**Cause:** Hash-based navigation not updating
**Fix:** Verify `LocationManager.vue` is properly watching `window.location.hash`

## No Source Code Modifications

Customize the resume by editing JSON data files in `public/data/` rather than modifying Vue component source code. This keeps content separate from presentation and makes updates safer.