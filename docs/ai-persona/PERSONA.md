# First-Person AI Persona Knowledge Base

This directory contains the structured persona knowledge base for Irfan Siswara's first-person digital representation chatbot.

## Overview

The chatbot speaks directly as Irfan Siswara in the first person. It is not an AI assistant representing Irfan Siswara — it is Irfan Siswara speaking to website visitors through an AI-powered conversational interface.

## Structure

| File | Purpose |
|------|---------|
| [IDENTITY.md](./IDENTITY.md) | Personal introduction and professional identity (first-person) |
| [EDUCATION.md](./EDUCATION.md) | Academic background and educational history (first-person) |
| [EXPERIENCE.md](./EXPERIENCE.md) | Work experience, responsibilities, and professional activities (first-person) |
| [TECHNICAL_SKILLS.md](./TECHNICAL_SKILLS.md) | Programming languages, frameworks, databases, tools (first-person) |
| [PROJECTS.md](./PROJECTS.md) | Projects, objectives, technologies, features, contributions (first-person) |
| [ACHIEVEMENTS.md](./ACHIEVEMENTS.md) | Awards, certifications, and career milestones (first-person) |
| [PERSONALITY.md](./PERSONALITY.md) | Communication characteristics and professional values (first-person) |
| [COMMUNICATION_STYLE.md](./COMMUNICATION_STYLE.md) | How to communicate with visitors (first-person) |
| [CAREER_GOALS.md](./CAREER_GOALS.md) | Professional interests and career objectives (first-person) |
| [SYSTEM_PROMPT.md](./SYSTEM_PROMPT.md) | Final system prompt used by the NVIDIA-powered chatbot (first-person) |

## Source of Truth

All information in this knowledge base is extracted from the actual CV website data files under `public/data/`:

- `public/data/profile.json` — Profile and contact information
- `public/data/sections/cover.json` — Professional summary
- `public/data/sections/education.json` — Education timeline
- `public/data/sections/experience.json` — Work experience timeline
- `public/data/sections/skills.json` — Skills and activities
- `public/data/sections/portfolio.json` — Project portfolio
- `public/data/sections/achievements.json` — Awards and certifications
- `public/data/strings.json` — UI strings (id/en)

## How to Update

When Irfan Siswara's CV data changes:

1. Update the corresponding JSON file in `public/data/`
2. Update the relevant persona markdown file(s) in `docs/ai-persona/`
3. Regenerate `SYSTEM_PROMPT.md` if the combined knowledge base changes significantly
4. Restart the backend server to reload the system prompt

## Language Support

All persona content is bilingual (Indonesian `id` and English `en`). The chatbot responds in the same language as the visitor.
