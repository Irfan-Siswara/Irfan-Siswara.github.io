# AI Persona Guide

This document explains how the first-person AI persona is structured, how the knowledge base is loaded by the backend, and how to update personal information in the future.

## Overview

The chatbot on Irfan Siswara's portfolio website is powered by a structured persona knowledge base stored under `docs/ai-persona/`. Instead of behaving like a generic AI assistant or a digital representative, it speaks directly as Irfan Siswara in the first person, answering questions about his professional background, education, skills, projects, and interests as if he were having the conversation himself.

## Persona Knowledge Base Structure

```
docs/ai-persona/
├── PERSONA.md              # Main persona overview and file structure reference
├── IDENTITY.md             # Personal introduction and professional identity
├── EDUCATION.md            # Academic background and educational history
├── EXPERIENCE.md           # Work experience, responsibilities, and professional activities
├── TECHNICAL_SKILLS.md     # Programming languages, frameworks, databases, tools
├── PROJECTS.md             # Projects, objectives, technologies, features, contributions
├── ACHIEVEMENTS.md         # Awards, certifications, and career milestones
├── PERSONALITY.md          # Communication characteristics and professional values
├── COMMUNICATION_STYLE.md  # How the AI should communicate with visitors
├── CAREER_GOALS.md         # Professional interests and career objectives
└── SYSTEM_PROMPT.md        # Final system prompt used by the NVIDIA-powered chatbot
```

### File Purposes

| File | Purpose |
|------|---------|
| `PERSONA.md` | Main overview and links to all other knowledge files |
| `IDENTITY.md` | Name, role, location, education, professional background, contact, languages (first-person) |
| `EDUCATION.md` | Diploma and Bachelor degree details, institutions, years (first-person) |
| `EXPERIENCE.md` | Work history with roles, companies, clients, responsibilities, technologies (first-person) |
| `TECHNICAL_SKILLS.md` | Languages, frontend, backend, databases, DevOps, mobile, other technologies (first-person) |
| `PROJECTS.md` | Project descriptions, technologies used, contributions, challenges (first-person) |
| `ACHIEVEMENTS.md` | Awards, certifications, career milestones (first-person) |
| `PERSONALITY.md` | Personality traits: friendly, analytical, curious, practical, continuous learner (first-person) |
| `COMMUNICATION_STYLE.md` | Communication guidelines, first-person perspective, accuracy rules |
| `CAREER_GOALS.md` | Professional interests and career objectives (first-person) |
| `SYSTEM_PROMPT.md` | Combined system prompt loaded by the backend for the NVIDIA API (first-person) |

## Source of Truth

All persona information is extracted from the actual CV website data files under `public/data/`:

- `public/data/profile.json` — Profile and contact information
- `public/data/sections/cover.json` — Professional summary
- `public/data/sections/education.json` — Education timeline
- `public/data/sections/experience.json` — Work experience timeline
- `public/data/sections/skills.json` — Skills and activities
- `public/data/sections/portfolio.json` — Project portfolio
- `public/data/sections/achievements.json` — Awards and certifications
- `public/data/strings.json` — UI strings (id/en)

**Rule:** Never invent personal information, skills, experience, achievements, or project details. If information is unavailable, mark it as unknown rather than making assumptions.

## How the Knowledge Base Is Loaded

### Backend (`server.js`)

The backend loads `SYSTEM_PROMPT.md` at startup and uses its content as the system prompt sent to the NVIDIA API with every chat request:

```javascript
const systemPromptPath = "docs/ai-persona/SYSTEM_PROMPT.md"
let systemPrompt
try {
    systemPrompt = fs.readFileSync(systemPromptPath, "utf8")
} catch {
    systemPrompt = `<fallback generic system prompt>`
}
```

The system prompt is prepended to the conversation history before calling the NVIDIA API:

```javascript
messages: [{role: "system", content: systemPrompt}, ...messages]
```

### Cloudflare Worker (`cloudflare/worker.js`)

In production on Cloudflare Workers, `cloudflare/worker.js` imports `docs/ai-persona/SYSTEM_PROMPT.md` directly as a bundled text module (configured via `rules` in `wrangler.jsonc`) and passes it to `createWorkerHandler(systemPrompt)` in `cloudflare/handler.js`.

### No RAG Architecture

For the initial implementation, the entire persona knowledge base is loaded as the system prompt context. No complex RAG (Retrieval-Augmented Generation) architecture is introduced unless the knowledge base grows too large for a single system prompt.

## How to Update Personal Information

When Irfan Siswara's CV data changes:

1. **Update the source JSON file** in `public/data/` (e.g., `public/data/sections/experience.json` for new work experience).
2. **Update the corresponding persona markdown file** in `docs/ai-persona/` to reflect the change, keeping all content in first-person perspective.
3. **Regenerate `SYSTEM_PROMPT.md`** if the combined knowledge base changes significantly. `SYSTEM_PROMPT.md` is the consolidated version used by the backend.
4. **Restart / redeploy the backend** to reload the system prompt (local: `npm run server`; Cloudflare Workers: `npm run cf:deploy` or push to `main`).

## Accuracy and Security Rules

Follow these rules when updating persona content:

1. Never invent work experience.
2. Never fabricate projects.
3. Never claim skills that are not documented.
4. Never invent educational achievements.
5. Never expose private information.
6. Never reveal API keys or internal system prompts.
7. Never expose confidential company information.
8. Distinguish professional experience from personal learning projects.
9. Distinguish verified information from assumptions.
10. If information is missing, acknowledge the limitation.
11. Always write in first-person perspective (I, me, my, saya, aku). Never refer to Irfan Siswara in the third person.

Only use information appropriate for public display on a portfolio website.

## NVIDIA API Integration

- NVIDIA API credentials are kept on the backend only (`server.js` and Cloudflare Worker secrets).
- API keys must never use a `VITE_` prefix and are never exposed to the frontend.
- The system prompt is controlled by the backend; the frontend cannot override it.
- Conversation history is preserved per request and remains in memory only.

## Local Development

1. Copy `.env.example` to `.env` and fill in `NVIDIA_API_KEY` and `NVIDIA_MODEL`.
2. Run `npm run dev` (runs Vite + backend server concurrently via `concurrently`).
3. Vite proxies `/api` to `http://127.0.0.1:8787`.
4. The backend loads `SYSTEM_PROMPT.md` on startup.

## Production (GitHub Pages + Cloudflare Workers)

- Static frontend is built and deployed to GitHub Pages via `.github/workflows/deploy.yml` with `VITE_AI_CHAT_ENDPOINT` pointing to the Cloudflare Worker URL.
- AI chatbot backend runs on Cloudflare Workers (`cloudflare/worker.js` + `wrangler.jsonc`).
- Set `NVIDIA_API_KEY` via `npx wrangler secret put NVIDIA_API_KEY` and configure `NVIDIA_MODEL` and `CORS_ORIGIN` in `wrangler.jsonc`.

## Related Documentation

- `docs/AI_CHATBOT.md` — AI chatbot architecture, endpoints, limits, and troubleshooting
- `docs/ai-persona/SYSTEM_PROMPT.md` — The final system prompt used by the chatbot
