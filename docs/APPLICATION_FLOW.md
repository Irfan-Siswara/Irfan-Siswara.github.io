# Application Flow

## Application Initialization

1. **Browser loads `index.html`** — The HTML entry point loads `src/main.js` as a module script
2. **`src/main.js` creates the Vue app** — Creates the Vue 3 application instance and mounts `App.vue`
3. **`src/App.vue` mounts all managers** — The root component wraps child components in a manager chain:
   - `DataManager` — Loads all JSON data files
   - `WindowObserver` — Tracks window dimensions, scroll, hash, clipboard
   - `FeedbacksManager` — Manages toast notifications
   - `LanguageManager` — Handles i18n and language persistence
   - `LocationManager` — Handles hash-based navigation
   - `ModalManager` — Manages modal dialogs
   - `Resume` — Renders the resume content
4. **DataManager loads JSON data** — Fetches all content files from `public/data/` (settings, profile, sections, categories, strings, and individual section files)
5. **Resume.vue renders** — Based on the presentation mode (ONE_AT_ONCE for mobile, ALL_AT_ONCE for desktop), renders NavigationWrapper and Section components

## Main User Workflows

### Viewing the Resume

1. User opens the site at `irfan-siswara.github.io`
2. Application initializes and loads all JSON data
3. Resume renders with all sections (desktop) or first section (mobile)
4. User navigates between sections via:
   - **Desktop:** Sidebar navigation (click section name)
   - **Mobile:** Tab controller or pills controller
5. URL hash updates to reflect active section (e.g., `#experience`)

### Switching Language

1. User clicks language toggle
2. `LanguageManager` updates `currentLang` and saves to `localStorage`
3. All components re-render with the new locale (id/en)
4. UI strings, section content, and dates update accordingly

### Submitting Contact Form

1. User fills out the contact form (name, email, message)
2. User clicks submit
3. `emails.js` sends the form data via EmailJS
4. `FeedbacksManager` displays a success or error toast notification
5. No backend is required — EmailJS handles email delivery

### Navigating Between Sections

1. User clicks a navigation item
2. `LocationManager` updates `window.location.hash`
3. Hash change triggers reactive update of `activeSection`
4. `Resume.vue` re-renders to show the active section
5. On mobile, presentation mode switches to ONE_AT_ONCE

## Authentication Flow

**No authentication system exists.** The application is a static, public resume site with no user accounts, login, or protected routes.

## Data Loading Flow

```
DataManager
    │
    ├──► fetches settings.json
    ├──► fetches strings.json
    ├──► fetches profile.json
    ├──► fetches categories.json
    ├──► fetches sections.json
    ├──► fetches sections/cover.json
    ├──► fetches sections/education.json
    ├──► fetches sections/experience.json
    ├──► fetches sections/skills.json
    ├──► fetches sections/portfolio.json
    ├──► fetches sections/achievements.json
    └──► fetches sections/contact.json
    │
    ▼
provides all data to child components via inject()
```

## Navigation Flow

```
User clicks nav item
    │
    ▼
LocationManager updates window.location.hash
    │
    ▼
WindowObserver detects hash change
    │
    ▼
LocationManager.reactive activeSection updates
    │
    ▼
Resume.vue re-renders Section components
    │
    ▼
Active section highlighted in navigation
```

## Error and Loading States

- **Loader.vue** — Simulates loading progress based on image load status and time; displayed during initial data load
- **ArticleUnavailable.vue** — Fallback component rendered when an article type is not found in ARTICLES_MAP
- **FeedbacksManager** — Displays toast notifications for errors (e.g., contact form submission failures)
- **No global error boundary** — Errors are handled at the component level