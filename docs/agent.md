# Agent Instructions for VS Code

This file provides instructions for AI coding assistants (GitHub Copilot, Cursor, etc.) working on the Irfan Siswara Resume project.

## Project Identity

This is a personal resume/portfolio website for Irfan Siswara, built with Vue 3. It is a data-driven application where all content is stored in JSON files under `public/data/`.

**Project location:** `D:\CODING\irfan-siswara.github.io`
**Documentation:** See `docs/AI_CONTEXT.md` for the full AI context guide

## Critical Rules

1. **Do not modify application source code unless absolutely necessary.** Customize via JSON data files in `public/data/`.
2. **All JSON content must be bilingual** — every content file needs both `id` and `en` locale blocks.
3. **Do not add Vue Router, Vuex, or Pinia** — the project intentionally uses hash-based navigation and provide/inject state management.
4. **No backend API** — all data is static JSON; contact form uses EmailJS.
5. **Validate JSON syntax** before saving any data file.
6. **Test with `npm run dev`** after making changes.
7. **Build with `npm run build`** to verify production build succeeds.

## Important File Locations

| Purpose | File Path |
|---------|-----------|
| App entry | `src/main.js` |
| Root component | `src/App.vue` |
| Data loading | `src/vue/stack/DataManager.vue` |
| Navigation | `src/vue/stack/LocationManager.vue` |
| Language/i18n | `src/vue/stack/LanguageManager.vue` |
| Window info | `src/vue/stack/WindowObserver.vue` |
| Resume renderer | `src/vue/stack/Resume.vue` |
| Section body | `src/vue/components/sections/SectionBody.vue` |
| Article mapping | `src/vue/components/sections/SectionBody.vue` (ARTICLES_MAP) |
| Section model | `src/models/Section.js` |
| Article model | `src/models/Article.js` |
| Utilities | `src/composables/utils.js` |
| EmailJS | `src/composables/emails.js` |
| Vite config | `vite.config.js` |
| Package scripts | `package.json` |
| SCSS variables | `src/vue/scss/_variables.scss` |

## Data Files (Edit These for Content Changes)

| Content | File Path |
|---------|-----------|
| Profile | `public/data/profile.json` |
| Cover | `public/data/sections/cover.json` |
| Experience | `public/data/sections/experience.json` |
| Education | `public/data/sections/education.json` |
| Skills | `public/data/sections/skills.json` |
| Categories | `public/data/categories.json` |
| Portfolio | `public/data/sections/portfolio.json` |
| Achievements | `public/data/sections/achievements.json` |
| Contact | `public/data/sections/contact.json` |
| Strings (UI) | `public/data/strings.json` |
| Settings | `public/data/settings.json` |
| Section definitions | `public/data/sections.json` |

## Before Modifying Specific Features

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

## Safe Modification Checklist

- [ ] Read `docs/AI_CONTEXT.md` first
- [ ] Prefer JSON data edits over component edits
- [ ] Keep JSON bilingual (id/en)
- [ ] Validate JSON syntax
- [ ] Test with `npm run dev`
- [ ] Build with `npm run build`
- [ ] Do not modify `src/main.js` or `src/App.vue` unless changing the manager chain
- [ ] Do not add Vue Router or Vuex/Pinia
- [ ] Check image paths exist in `public/images/`
- [ ] Update `docs/` after changes

## Documentation Files

- `docs/AI_CONTEXT.md` — Start here for AI context
- `docs/PROJECT_OVERVIEW.md` — Project purpose and features
- `docs/PROJECT_STRUCTURE.md` — Folder hierarchy and important files
- `docs/ARCHITECTURE.md` — Architecture patterns and data flow
- `docs/APPLICATION_FLOW.md` — Initialization and workflows
- `docs/ROUTING_AND_NAVIGATION.md` — Hash-based navigation
- `docs/COMPONENTS.md` — Component responsibilities and relationships
- `docs/API_INTEGRATION.md` — EmailJS and external services
- `docs/STATE_MANAGEMENT.md` — Provide/inject state management
- `docs/BUSINESS_LOGIC.md` — Business modules and workflows
- `docs/CONFIGURATION.md` — Configuration files and settings
- `docs/DEPENDENCIES.md` — Dependency purposes
- `docs/DEVELOPMENT_GUIDE.md` — Installation, commands, how-to guides
- `docs/README.md` — Documentation index