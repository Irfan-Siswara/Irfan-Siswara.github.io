# Components

## Important Components

### Manager Components (`src/vue/stack/`)

| Component | Purpose | Provides |
|-----------|---------|----------|
| `App.vue` | Root wrapper | Chains all managers |
| `DataManager.vue` | Loads JSON data | settings, profile, sections, categories, strings |
| `WindowObserver.vue` | Window/screen info | windowWidth, windowHeight, scrollY, hash, clipboard |
| `LanguageManager.vue` | Internationalization | currentLang, localize, localizeFromStrings, localizeDate |
| `LocationManager.vue` | Hash navigation | activeSection, presentationMode, nav functions |
| `FeedbacksManager.vue` | Toast notifications | showFeedback functions |
| `ModalManager.vue` | Modal dialogs | open/close modal functions |

### Resume Component

| Component | Purpose |
|-----------|---------|
| `Resume.vue` | Main resume renderer; renders NavigationWrapper + Sections based on presentation mode |

### Section Components (`src/vue/components/sections/`)

| Component | Purpose | Props |
|-----------|---------|-------|
| `Section.vue` | Section container wrapper | section data |
| `SectionBody.vue` | Maps article types to components via ARTICLES_MAP | section, articles |
| `ArticleContactForm.vue` | Contact form with EmailJS | - |
| `ArticleContactOptions.vue` | Contact options (email, phone, social) | - |
| `ArticlePortfolio.vue` | Project gallery with category filters | - |
| `ArticleProfile.vue` | Profile header with photo | - |
| `ArticleSkills.vue` | Skills by category | - |
| `ArticleThread.vue` | Thread/list items | - |
| `ArticleTimeline.vue` | Timeline (experience, education) | - |
| `ArticleUnavailable.vue` | Fallback for unknown article types | - |

### Navigation Components (`src/vue/components/navigation/`)

| Component | Purpose | Mode |
|-----------|---------|------|
| `NavigationWrapper.vue` | Renders appropriate nav based on mode | All |
| `NavigationDesktop.vue` | Sidebar navigation | ALL_AT_ONCE |
| `NavigationMobile.vue` | Mobile tab controller | ONE_AT_ONCE |
| `NavigationPills.vue` | Section pill indicators | ALL_AT_ONCE |

### Shared Components (`src/vue/components/shared/`)

| Component | Purpose |
|-----------|---------|
| `Loader.vue` | Loading progress simulation during initial load |

## Component Responsibilities

### DataManager.vue
- Loads all JSON files from `public/data/` at startup
- Provides settings, profile, sections, categories, strings via inject
- Single source of truth for all resume content

### LocationManager.vue
- Watches `window.location.hash` for navigation changes
- Tracks active section and presentation mode
- Provides navigation functions to child components

### WindowObserver.vue
- Tracks window dimensions, scroll position, hash changes
- Provides clipboard access
- Detects device type (mobile/desktop)

### LanguageManager.vue
- Manages current language (id/en)
- Provides localize() functions for template translation
- Persists language choice to localStorage

### SectionBody.vue
- Contains ARTICLES_MAP that maps article component types to Vue components
- Renders the appropriate Article* component for each article in a section
- Falls back to ArticleUnavailable for unknown types

### Resume.vue
- Receives section data from DataManager via inject
- Renders NavigationWrapper and Section components
- Switches between ONE_AT_ONCE and ALL_AT_ONCE presentation modes

## Props and Emits

### Section.vue
- **Props:** `section` (Section object with type, articles, settings)
- **Emits:** None

### SectionBody.vue
- **Props:** `section` (Section object), `articles` (array of Article objects)
- **Emits:** None

### NavigationDesktop.vue / NavigationMobile.vue / NavigationPills.vue
- **Props:** None (consume injected state from LocationManager)
- **Emits:** None (call LocationManager functions directly)

### ArticleContactForm.vue
- **Props:** None
- **Emits:** None (handles EmailJS submission internally)

### ArticlePortfolio.vue
- **Props:** None
- **Emits:** None

### ArticleTimeline.vue
- **Props:** None
- **Emits:** None

### ArticleSkills.vue
- **Props:** None
- **Emits:** None

## Component Dependencies

```
Resume.vue
├── NavigationWrapper.vue
│   ├── NavigationDesktop.vue (ALL_AT_ONCE)
│   ├── NavigationMobile.vue (ONE_AT_ONCE)
│   └── NavigationPills.vue (ALL_AT_ONCE)
└── Section.vue (per section)
    └── SectionBody.vue
        └── Article*.vue (per article type)
            ├── ArticleContactForm.vue
            ├── ArticleContactOptions.vue
            ├── ArticlePortfolio.vue
            ├── ArticleProfile.vue
            ├── ArticleSkills.vue
            ├── ArticleThread.vue
            ├── ArticleTimeline.vue
            └── ArticleUnavailable.vue (fallback)
```

All components consume injected state from:
- DataManager (settings, profile, sections, categories, strings)
- LanguageManager (currentLang, localize functions)
- LocationManager (activeSection, presentationMode)
- WindowObserver (window dimensions, scroll, hash)
- FeedbacksManager (toast notifications)
- ModalManager (modal dialogs)

## Reusable Components

| Component | Reusability | Usage |
|-----------|-------------|-------|
| `ArticleTimeline.vue` | High | Used by both experience and education sections |
| `ArticleThread.vue` | Medium | Used by cover and achievements sections |
| `ArticleSkills.vue` | Medium | Used by skills section |
| `ArticlePortfolio.vue` | Medium | Used by portfolio section |
| `Loader.vue` | High | Used during initial app load |
| `NavigationWrapper.vue` | High | Used by Resume.vue |

## Component Relationships

### Parent-Child Relationships

- `App.vue` → `DataManager`, `WindowObserver`, `FeedbacksManager`, `LanguageManager`, `LocationManager`, `ModalManager`, `Resume`
- `Resume.vue` → `NavigationWrapper`, `Section` (multiple)
- `Section.vue` → `SectionBody`
- `SectionBody.vue` → `Article*` (one per article)
- `NavigationWrapper.vue` → `NavigationDesktop` OR `NavigationMobile` + `NavigationPills`

### Provide/Inject Chain

```
App.vue (provides nothing directly)
├── DataManager (provides: settings, profile, sections, categories, strings)
├── WindowObserver (provides: windowWidth, windowHeight, scrollY, hash, clipboard)
├── FeedbacksManager (provides: feedback functions)
├── LanguageManager (provides: currentLang, localize, localizeFromStrings, localizeDate)
├── LocationManager (provides: activeSection, presentationMode, nav functions)
├── ModalManager (provides: modal functions)
└── Resume (injects from all above)
    ├── NavigationWrapper (injects from LocationManager)
    └── Section (injects from DataManager, LanguageManager, LocationManager)
        └── SectionBody (injects from DataManager, LanguageManager)
            └── Article* (injects from DataManager, LanguageManager)
```

## Slots

No named slots are used in the component architecture. Components receive data through props and injected state.

## Component Communication Mechanisms

1. **Provide/Inject** — Primary mechanism for cross-component state sharing
2. **Props** — Section data passed from parent to child components
3. **Direct method calls** — Navigation components call LocationManager functions directly
4. **Event emission** — Not used extensively; components react to injected state changes