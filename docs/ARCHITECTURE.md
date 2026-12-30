# Architecture

## Application Architecture

The application follows a **data-driven, component-based architecture** with a **provide/inject state management pattern**. There is no Vue Router, no Vuex, and no Pinia. All state is managed through Vue's dependency injection system.

### Architectural Layers

```
┌─────────────────────────────────────────────────────────┐
│                    index.html                            │
│              (HTML Entry Point)                         │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    src/main.js                           │
│              (Vue App Creation & Mount)                  │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  src/App.vue                             │
│         (Root: DataManager → WindowObserver →            │
│          FeedbacksManager → LanguageManager →            │
│          LocationManager → ModalManager → Resume)        │
└─────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
┌──────────────────┐        ┌──────────────────────┐
│ NavigationWrapper│        │      Resume.vue       │
│ (Nav controls)   │        │ (Section renderer)    │
└──────────────────┘        └──────────────────────┘
                                    │
                                    ▼
                           ┌──────────────────┐
                           │    Section       │
                           │  (per section)   │
                           └──────────────────┘
                                    │
                                    ▼
                           ┌──────────────────┐
                           │  SectionBody     │
                           │ (ARTICLES_MAP)   │
                           └──────────────────┘
                                    │
                                    ▼
                           ┌──────────────────┐
                           │  Article*        │
                           │ (specific type)  │
                           └──────────────────┘
```

## Architectural Patterns

### 1. Provide/Inject State Management

State is managed through Vue's provide/inject chain rather than a centralized store:

- **DataManager** provides: `settings`, `profile`, `sections`, `categories`, `strings`
- **LanguageManager** provides: `currentLang`, `localize`, `localizeFromStrings`, `localizeDate`
- **LocationManager** provides: `activeSection`, `presentationMode`, navigation functions
- **WindowObserver** provides: `windowWidth`, `windowHeight`, `scrollY`, `hash`, clipboard
- **FeedbacksManager** provides: toast notification functions
- **ModalManager** provides: modal open/close functions

Components consume injected state via `inject()` calls.

### 2. Data-Driven Content

All resume content is stored in JSON files under `public/data/`. The `DataManager` loads these files at startup and makes them available to all components via inject. Content changes require only JSON edits, not component modifications.

### 3. Section-Based Rendering

The application is organized into sections (cover, experience, education, skills, portfolio, achievements, contact). Each section:
- Has a type: `centered`, `column`, or `row` (from `Section.Types` enum)
- Contains articles with specific component types
- Is rendered by `Section.vue` → `SectionBody.vue` → specific `Article*` component

### 4. Presentation Modes

Three presentation modes control how sections are displayed:

| Mode | Description | Device |
|------|-------------|--------|
| `ONE_AT_ONCE` | Only one section visible at a time | Mobile |
| `ALL_AT_ONCE` | All sections visible simultaneously | Desktop |
| `NONE` | No sections visible | Transitional |

## Module Relationships

```mermaid
graph TD
    DataManager[DataManager] -->|provides| Resume[Resume]
    DataManager -->|provides| SectionBody[SectionBody]
    DataManager -->|provides| ArticleComponents[Article* Components]
    
    LanguageManager[LanguageManager] -->|provides| Resume
    LanguageManager -->|provides| SectionBody
    LanguageManager -->|provides| ArticleComponents
    
    LocationManager[LocationManager] -->|provides| Resume
    LocationManager -->|provides| NavigationWrapper[NavigationWrapper]
    LocationManager -->|provides| SectionBody
    
    WindowObserver[WindowObserver] -->|provides| Resume
    WindowObserver -->|provides| NavigationWrapper
    
    Resume -->|renders| NavigationWrapper
    Resume -->|renders| Section[Section Components]
    Section -->|renders| SectionBody
    SectionBody -->|maps via ARTICLES_MAP| Article[Article* Components]
    
    FeedbacksManager[FeedbacksManager] -->|provides| All[All Components]
    ModalManager[ModalManager] -->|provides| All
```

## Data Flow

1. **Initialization:** `main.js` mounts `App.vue`, which wraps all managers
2. **Data Loading:** `DataManager` fetches all JSON files from `public/data/`
3. **State Provision:** Managers provide state via Vue's provide/inject
4. **Rendering:** `Resume.vue` renders `NavigationWrapper` and `Section` components
5. **Navigation:** User clicks nav item → `LocationManager` updates hash → active section changes
6. **Language Switch:** User changes language → `LanguageManager` updates localStorage → components re-render with new locale
7. **Contact Form:** User submits form → `emails.js` sends via EmailJS → `FeedbacksManager` shows toast

8. **AI Chat:** Chat widget sends messages to `VITE_AI_CHAT_ENDPOINT` (`/api/chat` locally, Cloudflare Worker in production) → backend validates history and prepends `SYSTEM_PROMPT.md` → NVIDIA chat completions API → sanitized Markdown response in Vue

9. **Telegram Logging (Optional):** User message → Telegram service logs asynchronously → Backend continues processing → AI response returned to user → AI response logged asynchronously → Telegram group receives formatted logs (all Telegram operations are non-blocking and failure-isolated)

## Component Architecture

### Section Types (`src/models/Section.js`)

| Type | Description |
|------|-------------|
| `centered` | Single column, centered content |
| `column` | Two-column layout |
| `row` | Row-based layout |

### Article Component Mapping (`src/vue/components/sections/SectionBody.vue`)

| Article Type | Component | Purpose |
|-------------|-----------|---------|
| `ArticleContactForm` | Contact form with EmailJS | Contact section |
| `ArticleContactOptions` | Contact options (email, phone, social) | Contact section |
| `ArticlePortfolio` | Project gallery with filters | Portfolio section |
| `ArticleProfile` | Profile header with photo | Cover section |
| `ArticleSkills` | Skills by category | Skills section |
| `ArticleThread` | Thread/list items | Various sections |
| `ArticleTimeline` | Timeline (experience, education) | Experience, Education |
| `ArticleUnavailable` | Fallback for unknown types | Error handling |

Unknown article types render `ArticleUnavailable`.