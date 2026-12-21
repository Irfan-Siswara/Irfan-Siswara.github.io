# Project Overview

## Project Purpose

This is a personal resume/portfolio website for Irfan Siswara, a Full-Stack Developer. The site showcases his professional experience, education, skills, portfolio projects, and achievements in a clean, responsive, bilingual (Indonesian/English) format.

## Main Features

- **Profile section** — Personal information, contact options, language proficiency
- **Cover section** — Professional summary/description
- **Experience timeline** — Work history with company logos, dates, responsibilities, and tags
- **Education timeline** — Academic background with institutions and dates
- **Skills section** — Skill categories with proficiency levels and tags
- **Portfolio section** — Project gallery with category filtering (Web, Desktop, Mobile)
- **Achievements section** — Awards and certifications
- **Contact section** — EmailJS-powered contact form
- **Bilingual support** — Indonesian (default) and English language switching
- **Responsive design** — Desktop sidebar navigation, mobile tab navigation
- **Presentation modes** — One-at-a-time (mobile) and all-at-once (desktop) section display

## Technology Stack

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

## Application Modules

| Module | Description | Key Files |
|--------|-------------|-----------|
| Data Loading | Loads all JSON content files | `src/vue/stack/DataManager.vue` |
| Navigation | Hash-based section navigation | `src/vue/stack/LocationManager.vue` |
| Window Observation | Window dimensions, scroll, hash, clipboard | `src/vue/stack/WindowObserver.vue` |
| Language Management | i18n, localStorage language persistence | `src/vue/stack/LanguageManager.vue` |
| Feedback | Toast notifications | `src/vue/stack/FeedbacksManager.vue` |
| Modal | Modal dialog management | `src/vue/stack/ModalManager.vue` |
| Resume Rendering | Renders sections based on presentation mode | `src/vue/stack/Resume.vue` |
| Section Components | Individual section renderers | `src/vue/components/sections/` |
| Navigation Components | Desktop/mobile navigation | `src/vue/components/navigation/` |
| Data Models | Section and Article classes | `src/models/Section.js`, `src/models/Article.js` |
| Utilities | Helper functions | `src/composables/utils.js` |
| Email Integration | EmailJS contact form | `src/composables/emails.js` |

## High-Level Functionality

1. Application loads and initializes all managers
2. DataManager fetches all JSON data files from `public/data/`
3. Resume.vue renders sections based on the current presentation mode
4. User navigates via hash-based URLs (desktop sidebar or mobile tabs)
5. Language can be switched between Indonesian and English
6. Contact form submits via EmailJS (no backend required)