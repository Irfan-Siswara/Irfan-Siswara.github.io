# Business Logic

## Main Business Modules

The application is a personal resume/portfolio website. The business logic is organized around displaying professional information:

| Module | Purpose | Data Source |
|--------|---------|-------------|
| Profile | Personal information and contact | `public/data/profile.json` |
| Cover | Professional summary/description | `public/data/sections/cover.json` |
| Experience | Work history timeline | `public/data/sections/experience.json` |
| Education | Academic background | `public/data/sections/education.json` |
| Skills | Technical skills by category | `public/data/sections/skills.json`, `public/data/categories.json` |
| Portfolio | Project gallery | `public/data/sections/portfolio.json` |
| Achievements | Awards and certifications | `public/data/sections/achievements.json` |
| Contact | Contact form | `public/data/sections/contact.json` |

## Business Workflows

### Resume Display Workflow

1. Application loads and DataManager fetches all JSON data
2. Resume.vue renders sections based on presentation mode
3. User navigates between sections via hash-based navigation
4. Language can be switched between Indonesian and English
5. Each section displays its data using the appropriate Article component

### Contact Form Workflow

1. User fills out contact form (name, email, message)
2. User submits the form
3. `src/composables/emails.js` sends data via EmailJS
4. FeedbacksManager displays success/error toast
5. No backend processing — EmailJS handles email delivery

### Language Switching Workflow

1. User selects a language (id/en)
2. LanguageManager updates currentLang and saves to localStorage
3. All components re-render with new locale
4. UI strings and content update accordingly

## Important Functions

### DataManager.vue
- Loads all JSON files from `public/data/`
- Provides content data to all components via inject

### LocationManager.vue
- Watches `window.location.hash` for navigation
- Manages active section state
- Manages presentation mode (ONE_AT_ONCE, ALL_AT_ONCE, NONE)

### LanguageManager.vue
- `localize(key)` — Translate string key to current language
- `localizeFromStrings(obj, key)` — Translate from strings object
- `localizeDate(date)` — Format date in current language

### WindowObserver.vue
- Tracks window dimensions, scroll position, hash
- Provides clipboard access

### src/composables/utils.js
- `clamp(value, min, max)` — Clamp a value between min and max
- `resolvePath(path)` — Resolve asset paths
- `isValidEmail(email)` — Validate email format
- `getYearsPassedSince(year)` — Calculate years since a given year

### src/composables/emails.js
- EmailJS integration for contact form submission

### src/models/Section.js
- Section class with Types enum (centered, column, row)
- Section data structure and methods

### src/models/Article.js
- Article class with item sorting logic
- Article data structure and methods

## Data Processing Logic

### Section Rendering

1. `SectionBody.vue` receives section data and articles
2. Uses `ARTICLES_MAP` to map article component types to Vue components
3. Renders the appropriate Article component for each article
4. Falls back to `ArticleUnavailable` for unknown types

### Article Sorting

Articles are sorted based on section settings:
- `order_items_by` — Field to sort by (e.g., 'id', 'dateStart')
- `order_items_sort` — Sort direction ('asc' or 'desc')

### Date Formatting

Dates are formatted by `LanguageManager.localizeDate()` based on the current language (id/en).

### Experience Timeline

Experience items are displayed as a timeline with:
- Company logo (or fallback icon)
- Title, description, and responsibilities
- Date range (start to end)
- Location (province, country)
- Institution name
- Tags (technologies used)

### Portfolio Filtering

Portfolio items can be filtered by category:
- `web` — Web applications
- `desktop` — Desktop applications
- `mobile` — Mobile applications
- `all` — All items

## Business Rules Identified from Source Code

1. **All content is bilingual** — Every content file must have both `id` and `en` locale blocks
2. **Image fallback** — If `img` is null, `fallbackFaIcon` is used instead
3. **Section types** — Each section has a type (centered, column, row) that determines layout
4. **Article mapping** — Unknown article types render `ArticleUnavailable`
5. **Presentation modes** — Mobile uses ONE_AT_ONCE, desktop uses ALL_AT_ONCE
6. **No backend** — All data is static JSON; contact form uses EmailJS
7. **Language persistence** — Language choice is saved to localStorage
8. **Hash navigation** — URL hash determines active section
9. **No authentication** — Public site with no user accounts
10. **No Vue Router** — Hash-based navigation only, no programmatic routes