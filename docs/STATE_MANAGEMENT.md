# State Management

## State Management Approach

**No Vuex or Pinia is used.** State is managed through Vue's **provide/inject dependency injection system**. Each manager component provides state that child components can inject and consume.

## Provide/Inject Chain

### DataManager
**Provides:**
- `settings` — Site settings (theme, contact config, etc.)
- `profile` — Profile information (name, contact, languages)
- `sections` — Section definitions and order
- `categories` — Skill categories
- `strings` — UI strings (id/en)

**File:** `src/vue/stack/DataManager.vue`

### LanguageManager
**Provides:**
- `currentLang` — Current language code ('id' or 'en')
- `localize(key)` — Translate a string key to current language
- `localizeFromStrings(obj, key)` — Translate from strings object
- `localizeDate(date)` — Format date in current language

**File:** `src/vue/stack/LanguageManager.vue`

### LocationManager
**Provides:**
- `activeSection` — Currently active section ID
- `presentationMode` — ONE_AT_ONCE, ALL_AT_ONCE, or NONE
- Navigation functions to update hash

**File:** `src/vue/stack/LocationManager.vue`

### WindowObserver
**Provides:**
- `windowWidth` — Current window width
- `windowHeight` — Current window height
- `scrollY` — Current scroll position
- `hash` — Current URL hash
- Clipboard access functions

**File:** `src/vue/stack/WindowObserver.vue`

### FeedbacksManager
**Provides:**
- Toast notification functions (success, error, info, warning)

**File:** `src/vue/stack/FeedbacksManager.vue`

### ModalManager
**Provides:**
- Modal open/close functions

**File:** `src/vue/stack/ModalManager.vue`

## State Flow

```
Manager Component (provides)
    │
    ▼
Child Component (injects)
    │
    ▼
Reactive update when provided state changes
```

## Data Sharing Between Components

Components share state through the provide/inject chain:

1. **DataManager → All components** — Content data (settings, profile, sections, categories, strings)
2. **LanguageManager → All components** — Language and localization functions
3. **LocationManager → Navigation/Section components** — Active section and presentation mode
4. **WindowObserver → Navigation/Resume components** — Window dimensions and scroll
5. **FeedbacksManager → All components** — Toast notifications
6. **ModalManager → All components** — Modal dialog state

## Example: Injecting State in a Component

```javascript
import { inject } from 'vue'

export default {
  setup() {
    const settings = inject('settings')
    const profile = inject('profile')
    const currentLang = inject('currentLang')
    const activeSection = inject('activeSection')
    const localize = inject('localize')
    
    return { settings, profile, currentLang, activeSection, localize }
  }
}
```

## No Centralized Store

There is no centralized store (Vuex/Pinia). All state is distributed across manager components. This means:

- No global state mutations
- No actions/mutations/commits pattern
- State changes are reactive through Vue's provide/inject
- Each manager owns its own state domain

## Local Storage Persistence

Language preference is persisted to `localStorage` by `LanguageManager`. No other state is persisted to localStorage.

## State Mutations

State mutations happen within manager components. Child components can only read injected state and call functions provided by managers to trigger changes (e.g., navigation functions from LocationManager).