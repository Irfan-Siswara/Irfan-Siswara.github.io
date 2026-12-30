# Project Structure

## Complete Folder Hierarchy

```
D:\CODING\irfan-siswara.github.io\
├── cloudflare/
│   ├── worker.js                 # Cloudflare Worker entrypoint (bundles SYSTEM_PROMPT.md)
│   └── handler.js                # Cloudflare Worker fetch/CORS/chat handler
├── services/
│   ├── chat/chat.service.js      # Shared CORS, validation, rate-limit, NVIDIA client
│   └── telegram/                 # Optional non-blocking Telegram logging service
├── tests/
│   └── chat.test.js              # Unit & Worker handler tests
├── server.js                     # Local Node AI chat backend
├── wrangler.jsonc                # Cloudflare Workers configuration
├── .dev.vars.example             # Local Wrangler secrets template
├── .env.example                  # Frontend/backend environment template
├── public/
│   ├── index.html                 # HTML entry point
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
│   │   │   ├── logo-binus-university.png
│   │   │   ├── logo-polban.png
│   │   │   ├── logo-beet.png
│   │   │   ├── logo-beesolution.jpg
│   │   │   ├── logo-prasma-dayareka.png
│   │   │   └── logo-iglo.png
│   │   └── portfolio/             # Project images
│   └── ...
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
│       ├── stack/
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
└── docs/                          # Documentation
```

## Important Folders

| Folder | Purpose |
|--------|---------|
| `public/data/` | All content data in JSON format — the single source of truth for resume content |
| `public/data/sections/` | Individual section data files (cover, education, experience, skills, portfolio, achievements, contact) |
| `public/images/places/` | Company and school logos used in experience/education timeline |
| `public/images/portfolio/` | Project images for portfolio section |
| `src/composables/` | Reusable composition functions (utils, emails, scheduler) |
| `src/models/` | Data model classes (Section, Article) |
| `src/vue/stack/` | Manager components that provide state via inject/provide |
| `src/vue/components/sections/` | Individual section rendering components |
| `src/vue/components/navigation/` | Navigation components (desktop, mobile, pills) |
| `src/vue/components/shared/` | Shared components (Loader, etc.) |

## Important Files

| File | Purpose |
|------|---------|
| `index.html` | HTML entry point, loads `src/main.js` |
| `src/main.js` | Creates Vue app, mounts `App.vue` |
| `src/App.vue` | Root component wrapping all managers |
| `src/vue/stack/DataManager.vue` | Loads all JSON data, provides settings/profile/sections/categories/strings via inject |
| `src/vue/stack/LocationManager.vue` | Hash-based navigation, active section state, presentation mode |
| `src/vue/stack/WindowObserver.vue` | Window dimensions, scroll position, hash, clipboard, device detection |
| `src/vue/stack/LanguageManager.vue` | Language selection, localize functions, localStorage persistence |
| `src/vue/stack/Resume.vue` | Renders NavigationWrapper + Section components based on presentation mode |
| `src/vue/components/sections/SectionBody.vue` | Maps article types to components via ARTICLES_MAP |
| `src/vue/components/navigation/NavigationWrapper.vue` | Renders appropriate nav controls based on presentation mode |
| `src/models/Section.js` | Section class with Types enum (centered, column, row) |
| `src/models/Article.js` | Article class with item sorting logic |
| `src/composables/utils.js` | Utility functions (clamp, resolvePath, isValidEmail, getYearsPassedSince, etc.) |
| `src/composables/emails.js` | EmailJS integration for contact form |
| `vite.config.js` | Vite config with Vue plugin, base URL, SCSS deprecation silences |
| `package.json` | Dependencies and scripts (dev, build, preview, deploy, resume:clear) |
| `server.js` | Local Node backend for `/api/chat` and NVIDIA API integration |
| `cloudflare/worker.js` | Production Cloudflare Worker entrypoint |
| `wrangler.jsonc` | Cloudflare Workers configuration, observability, and vars |
| `.env.example` | Template for backend NVIDIA variables and frontend endpoint |

## File Naming Conventions

- **Vue components:** PascalCase (e.g., `SectionBody.vue`, `NavigationDesktop.vue`)
- **JavaScript files:** camelCase (e.g., `main.js`, `utils.js`, `emails.js`)
- **JSON data files:** kebab-case or descriptive names (e.g., `profile.json`, `experience.json`, `portfolio.json`)
- **SCSS files:** kebab-case with underscore prefix for partials (e.g., `_variables.scss`)
- **Image files:** kebab-case or descriptive names (e.g., `logo-binus-university.png`)
- **Section data files:** kebab-case (e.g., `cover.json`, `education.json`, `experience.json`)