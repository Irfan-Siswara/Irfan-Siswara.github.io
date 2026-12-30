# AI Context Guide

This guide helps AI coding assistants understand the Irfan Siswara Resume project before making any code changes. Read this first.

## 1. Project Identity and Purpose

This is a personal resume/portfolio website built with Vue 3. It is a data-driven application where all content (profile, experience, education, skills, portfolio, achievements) is stored in JSON files under `public/data/`. The Vue components render this data dynamically. The site is deployed to GitHub Pages.

**Project location:** `D:\CODING\irfan-siswara.github.io`
**Live site:** irfan-siswara.github.io

## 2. Technology Stack and Architecture

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Vue 3 | Composition API |
| Build Tool | Vite | 6 |
| Styling | Bootstrap 5 + SCSS | - |
| Icons | Font Awesome 6, PrimeIcons | - |
| Charts | Chart.js | - |
| Carousel | Swiper | - |
| Email | EmailJS | - |
| Language | JavaScript (ES modules) | - |

**Architecture pattern:** Data-driven, component-based, provide/inject state management (no Vuex/Pinia, no Vue Router).

## 3. Important Directory Locations

```
D:\CODING\irfan-siswara.github.io\
├── public/
│   ├── data/
│   │   ├── settings.json          # Site settings, theme, contact config
│   │   ├── strings.json           # UI strings (id/en)
│   │   ├── profile.json           # Profile info & contact options
│   │   ├── categories.json        # Skill categories
│   │   ├── sections.json          # Section definitions & order
│   │   ├── sections/
│   │   │   ├── cover.json         # Profile description section
│   │   │   ├── education.json     # Education timeline
│   │   │   ├── experience.json    # Work experience timeline
│   │   │   ├── skills.json        # Skills data
│   │   │   ├── portfolio.json     # Project portfolio
│   │   │   ├── achievements.json  # Awards & certifications
│   │   │   └── contact.json       # Contact form config
│   │   └── cover.json             # (legacy)
│   ├── images/
│   │   ├── places/                # Company/school logos
│   │   └── portfolio/             # Project images
│   └── index.html                 # Entry HTML
├── src/
│   ├── main.js                    # App entry point
│   ├── App.vue                    # Root component
│   ├── composables/
│   │   ├── utils.js               # Utility functions
│   │   ├── emails.js              # EmailJS integration
│   │   └── scheduler.js           # Scheduling utilities
│   ├── models/
│   │   ├── Section.js             # Section class (Types enum)
│   │   └── Article.js             # Article class
│   └── vue/
│       ├── stack/                 # Manager components
│       │   ├── App.vue            # Root wrapper with all managers
│       │   ├── DataManager.vue    # Loads JSON data, provides via inject
│       │   ├── WindowObserver.vue # Window dims, scroll, hash, clipboard
│       │   ├── LanguageManager.vue # i18n, localStorage language
│       │   ├── LocationManager.vue # Hash-based navigation
│       │   ├── FeedbacksManager.vue # Toast notifications
│       │   └── ModalManager.vue   # Modal dialogs
│       ├── components/
│       │   ├── sections/
│       │   │   ├── Section.vue
│       │   │   ├── SectionBody.vue  # ARTICLES_MAP component mapping
│       │   │   ├── ArticleContactForm.vue
│       │   │   ├── ArticleContactOptions.vue
│       │   │   ├── ArticlePortfolio.vue
│       │   │   ├── ArticleProfile.vue
│       │   │   ├── ArticleSkills.vue
│       │   │   ├── ArticleThread.vue
│       │   │   ├── ArticleTimeline.vue
│       │   │   └── ArticleUnavailable.vue
│       │   ├── navigation/
│       │   │   ├── NavigationWrapper.vue
│       │   │   ├── NavigationDesktop.vue
│       │   │   ├── NavigationMobile.vue
│       │   │   └── NavigationPills.vue
│       │   └── shared/
│       │       ├── Loader.vue
│       │       └── ...
│       └── Resume.vue             # Main resume renderer
├── vite.config.js                 # Vite configuration
├── package.json                   # Dependencies & scripts
└── docs/                          # Documentation (this folder)
```

## 4. Application Entry Points

1. `index.html` — HTML entry, loads `src/main.js`
2. `src/main.js` — Creates Vue app, mounts `App.vue`
3. `src/vue/stack/App.vue` — Root component wrapping all managers (DataManager → WindowObserver → FeedbacksManager → LanguageManager → LocationManager → ModalManager → Resume)
4. `src/vue/stack/DataManager.vue` — Loads all JSON data files, provides settings/profile/sections/categories/strings via inject
5. `src/vue/stack/Resume.vue` — Renders NavigationWrapper + Section components based on presentation mode

## 5. Routing Structure

**No Vue Router is used.** Navigation is hash-based via `LocationManager.vue`:
- URL hash (`#section-id`) determines active section
- `LocationManager` watches `window.location.hash` and provides active section state
- Presentation modes: `ONE_AT_ONCE` (mobile), `ALL_AT_ONCE` (desktop), `NONE`
- Desktop: sidebar navigation; Mobile: tab controller + pills controller
- Route parameters: none (hash-only navigation)

## 6. Component Organization

**Section types** (from `src/models/Section.js`):
- `centered` — Single column, centered content
- `column` — Two-column layout
- `row` — Row-based layout

**Article component mapping** (`src/vue/components/sections/SectionBody.vue` ARTICLES_MAP):
- `ArticleContactForm` — Contact form (EmailJS)
- `ArticleContactOptions` — Contact options (email, phone, social)
- `ArticlePortfolio` — Project portfolio with filters
- `ArticleProfile` — Profile header with photo
- `ArticleSkills` — Skills by category
- `ArticleThread` — Thread/list items
- `ArticleTimeline` — Timeline (experience, education)
- `ArticleUnavailable` — Fallback for unknown types

**Navigation components:**
- `NavigationWrapper.vue` — Renders appropriate nav based on presentation mode
- `NavigationDesktop.vue` — Sidebar navigation
- `NavigationMobile.vue` — Mobile tab controller
- `NavigationPills.vue` — Section pills

## 7. API Integration Patterns

**No backend API for static content.** The application is fully static/frontend-only:
- All data comes from local JSON files in `public/data/`
- Contact form uses EmailJS (client-side email service) — configured in `public/data/sections/contact.json`
- Analytics POST to `https://admin.ryanbalieiro.com/api/analytics/mock` on app mount
- No interceptors, no authentication tokens, no API base URL

**AI Chatbot Backend:** The chatbot uses a separate backend API:
- Local development: `server.js` on port 8787
- Production (Cloudflare Workers): `cloudflare/worker.js` + `cloudflare/handler.js` (`wrangler.jsonc`)
- Shared core logic: `services/chat/chat.service.js`
- Endpoint: `POST /api/chat` (Cloudflare Worker also accepts `POST /` and `GET /health`)
- Backend loads NVIDIA API credentials from environment variables/secrets
- Backend loads AI persona from `docs/ai-persona/SYSTEM_PROMPT.md`

**Telegram Logging (Optional):** Independent background service for logging conversations:
- Service: `services/telegram/telegram.service.js`
- Sends chat logs to private Telegram group
- Non-blocking, fire-and-forget implementation
- Telegram failures never interrupt chatbot functionality
- Configuration: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_ENABLED`

## 8. State Management Approach

**No Vuex/Pinia.** State is managed via Vue provide/inject chain:
- `DataManager` loads JSON and provides: settings, profile, sections, categories, strings
- `LanguageManager` provides: current language, localize functions
- `LocationManager` provides: active section, presentation mode, hash navigation
- `WindowObserver` provides: window dimensions, scroll position, hash, clipboard
- `FeedbacksManager` provides: toast notifications
- `ModalManager` provides: modal dialog state

Components consume injected state via `inject()` calls.

## 9. Coding Conventions

- **File naming:** kebab-case for files, PascalCase for Vue components
- **JSON data:** Bilingual (id/en) locales in every content file
- **Component structure:** `<script setup>` with Composition API
- **Styling:** SCSS with Bootstrap overrides in `src/vue/scss/_variables.scss`
- **Images:** Referenced as relative paths (e.g., `images/places/logo-xxx.png`)
- **Icons:** Font Awesome classes (e.g., `fa-solid fa-user`) or PrimeIcons
- **No application source code modifications** — customize via JSON data files

## 10. Important Dependencies

| Dependency | Purpose |
|-----------|---------|
| vue | Core framework (v3) |
| vite | Build tool & dev server |
| bootstrap | CSS framework (v5) |
| @fortawesome/fontawesome-free | Icons |
| primeicons | Additional icons |
| chart.js | Charts (skills visualization) |
| swiper | Carousel/touch slider |
| @emailjs/browser | Contact form email |
| marked + dompurify | Sanitized AI chat Markdown rendering |

## 11. Business Logic Overview

The site displays Irfan Siswara's professional resume:
- **Profile:** Personal info, contact options, languages
- **Cover:** Professional summary/description
- **Experience:** 5 work entries (Bee Technology intern, Bee Solution Partners, Prasma Daya Reka, Indocyber Global Teknologi)
- **Education:** 2 entries (Politeknik Negeri Bandung, Binus University)
- **Skills:** 6 categories with proficiency levels
- **Portfolio:** 12 projects (Android game, web apps, desktop apps)
- **Achievements:** Awards and certifications
- **Contact:** EmailJS contact form

## 12. Important Implementation Constraints

- **No backend:** All data is static JSON; no server-side processing
- **No Vue Router:** Hash-based navigation only; no programmatic route params
- **No Vuex/Pinia:** State via provide/inject; avoid adding new state management
- **EmailJS for contact:** No custom backend endpoint for form submissions
- **GitHub Pages deployment:** Base URL configured in `vite.config.js`
- **Bilingual content:** All JSON content must have both `id` and `en` locales
- **Image fallback:** If `img` is null, `fallbackFaIcon` is used instead
- **AI chatbot:** The Vue widget is static but requires the separate `server.js` backend for NVIDIA API credentials.

## 13. Files to Inspect Before Modifying Specific Features

| Feature | Files to Inspect |
|---------|-----------------|
| Profile info | `public/data/profile.json`, `public/data/sections/cover.json` |
| Work experience | `public/data/sections/experience.json` |
| Education | `public/data/sections/education.json` |
| Skills | `public/data/sections/skills.json`, `public/data/categories.json` |
| Portfolio projects | `public/data/sections/portfolio.json` |
| Achievements | `public/data/sections/achievements.json` |
| Contact form | `public/data/sections/contact.json`, `src/composables/emails.js` |
| Site settings | `public/data/settings.json`, `public/data/strings.json` |
| Navigation | `src/vue/stack/LocationManager.vue`, `src/vue/components/navigation/` |
| Section rendering | `src/vue/components/sections/SectionBody.vue`, `src/models/Section.js` |
| Styling/theme | `src/vue/scss/_variables.scss`, `vite.config.js` |
| Language/i18n | `src/vue/stack/LanguageManager.vue`, `public/data/strings.json` |
| AI Chatbot | `src/vue/components/chatbot/`, `cloudflare/`, `services/chat/`, `server.js`, `wrangler.jsonc`, `docs/ai-persona/` |
| Telegram Logging | `services/telegram/`, `.env`, `docs/TELEGRAM_CHAT_LOGGING.md` |

## 14. Instructions for Safely Modifying the Project

1. **Always start with `docs/AI_CONTEXT.md`** — understand the architecture before changing anything
2. **Prefer JSON data edits over component edits** — most content changes should be in `public/data/`
3. **Keep JSON bilingual** — every content file needs both `id` and `en` locale blocks
4. **Validate JSON syntax** — use a JSON validator before saving
5. **Test with `npm run dev`** — run dev server to verify changes locally
6. **Build with `npm run build`** — verify production build succeeds
7. **Do not modify `src/main.js` or `src/vue/stack/App.vue`** unless changing the manager chain
8. **Do not add Vue Router or Vuex/Pinia** — the project intentionally avoids them
9. **Check image paths** — verify referenced images exist in `public/images/`
10. **Update `docs/` after changes** — keep documentation in sync with code changes

## 15. References to Other Documentation Files

- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) — Project purpose, features, tech stack
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — Folder hierarchy, important files
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Architecture patterns, data flow, Mermaid diagrams
- [APPLICATION_FLOW.md](./APPLICATION_FLOW.md) — Initialization, user workflows, data loading
- [ROUTING_AND_NAVIGATION.md](./ROUTING_AND_NAVIGATION.md) — Hash-based navigation, presentation modes
- [COMPONENTS.md](./COMPONENTS.md) — Component responsibilities, props, emits, relationships
- [API_INTEGRATION.md](./API_INTEGRATION.md) — EmailJS, analytics, no backend API
- [AI_CHATBOT.md](./AI_CHATBOT.md) — AI chatbot architecture, NVIDIA API integration
- [TELEGRAM_CHAT_LOGGING.md](./TELEGRAM_CHAT_LOGGING.md) — Telegram bot setup and conversation logging
- [STATE_MANAGEMENT.md](./STATE_MANAGEMENT.md) — Provide/inject chain, stores
- [BUSINESS_LOGIC.md](./BUSINESS_LOGIC.md) — Business modules, workflows, rules
- [CONFIGURATION.md](./CONFIGURATION.md) — Environment variables, build config
- [DEPENDENCIES.md](./DEPENDENCIES.md) — Dependency purposes, integrations
- [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) — Installation, commands, how-to guides
- [README.md](./README.md) — Documentation index, recommended reading order