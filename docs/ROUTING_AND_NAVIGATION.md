# Routing and Navigation

## Route Definitions

**No Vue Router is used.** The application uses hash-based navigation via `LocationManager.vue`. Routes are defined implicitly by section IDs in `public/data/sections.json`.

### Sections (Routes)

| Section ID | Section Type | Component | Description |
|------------|-------------|-----------|-------------|
| `cover` | centered | ArticleProfile + ArticleThread | Profile header and description |
| `experience` | column | ArticleTimeline | Work experience timeline |
| `education` | column | ArticleTimeline | Education timeline |
| `skills` | column | ArticleSkills | Skills by category |
| `portfolio` | column | ArticlePortfolio | Project gallery |
| `achievements` | column | ArticleThread | Awards and certifications |
| `contact` | centered | ArticleContactForm + ArticleContactOptions | Contact form and options |

## Route Hierarchy

The application has a flat route hierarchy — all sections are top-level. There are no nested routes or child routes.

```
Resume (root)
├── cover
├── experience
├── education
├── skills
├── portfolio
├── achievements
└── contact
```

## Navigation Guards

**No navigation guards exist.** Since there is no Vue Router, there are no beforeEach, beforeResolve, or afterEach guards. Navigation is handled by `LocationManager` which simply updates `window.location.hash`.

## Lazy Loading

**No code splitting or lazy loading is used.** All components are imported statically at build time. Vite handles bundling and optimization.

## Route Parameters and Query Parameters

**No route parameters or query parameters are used.** Navigation is hash-only (e.g., `#experience`). There are no dynamic route segments or query string parameters.

## Navigation Components

### NavigationWrapper.vue

Renders the appropriate navigation controls based on the current presentation mode:
- `ONE_AT_ONCE` (mobile): Renders `NavigationMobile` (tab controller)
- `ALL_AT_ONCE` (desktop): Renders `NavigationDesktop` (sidebar) + `NavigationPills`
- `NONE`: Renders nothing

### NavigationDesktop.vue

Sidebar navigation component that:
- Lists all sections with their titles
- Highlights the active section
- Handles click events to update hash
- Only rendered in ALL_AT_ONCE mode

### NavigationMobile.vue

Mobile tab controller that:
- Shows section tabs for one-at-a-time viewing
- Handles tab switching
- Only rendered in ONE_AT_ONCE mode

### NavigationPills.vue

Section pills component that:
- Shows small pill indicators for each section
- Highlights the active section
- Handles click events to update hash
- Rendered alongside NavigationDesktop in ALL_AT_ONCE mode

## LocationManager

`src/vue/stack/LocationManager.vue` is the central navigation controller:

- Watches `window.location.hash` for changes
- Provides `activeSection` state to child components
- Provides `presentationMode` (ONE_AT_ONCE, ALL_AT_ONCE, NONE)
- Provides navigation functions to update hash
- Detects device type to set initial presentation mode
- Manages section active state based on hash

## Hash-Based Navigation Example

```
URL: https://irfan-siswara.github.io/#experience
Hash: #experience
Active Section: experience
Component: ArticleTimeline (experience.json data)
```

## Presentation Mode Switching

| Condition | Mode | Behavior |
|-----------|------|----------|
| Window width ≥ breakpoint | ALL_AT_ONCE | All sections visible, sidebar nav |
| Window width < breakpoint | ONE_AT_ONCE | One section at a time, mobile tabs |
| Initial load / transition | NONE | No sections visible |