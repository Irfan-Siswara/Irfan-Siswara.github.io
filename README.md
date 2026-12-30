# Irfan Siswara — Interactive Portfolio & AI Chatbot

Personal portfolio/resume website built with **Vue 3**, **Bootstrap 5**, and **Vite**, paired with a first-person **AI Chatbot** powered by NVIDIA NIM on **Cloudflare Workers**.

- **Static Frontend (GitHub Pages):** `https://irfan-siswara.github.io`
- **AI Chatbot Backend (Cloudflare Workers):** `cloudflare/worker.js` + `wrangler.jsonc`

---

## Features

- **Data-driven bilingual CV (`id` / `en`)** powered by JSON files in `public/data/`.
- **Adaptive layout:** fixed sidebar on desktop and tabbed bottom navigation on mobile.
- **First-person AI Chatbot** (`src/vue/components/chatbot/`) speaking as Irfan Siswara using the knowledge base in `docs/ai-persona/SYSTEM_PROMPT.md`, with sanitized Markdown rendering (`marked` + `dompurify`).
- **Contact Form via EmailJS** (`@emailjs/browser`) without exposing personal email or phone number publicly.
- **Optional non-blocking Telegram logging** (`services/telegram/`) for monitoring chatbot conversations.

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in `NVIDIA_API_KEY` and `NVIDIA_MODEL` (optional: Telegram variables).
3. Run the frontend and local Node backend concurrently:
   ```bash
   npm run dev
   ```
   Vite runs on `http://localhost:5173` and proxies `/api` to `http://127.0.0.1:8787`.

4. *(Optional)* Run the Cloudflare Worker locally:
   - Copy `.dev.vars.example` to `.dev.vars` and fill in `NVIDIA_API_KEY`.
   - Run `npm run cf:dev`.

5. Run unit tests:
   ```bash
   npm run test:chat
   ```

---

## Deployment

### 1. AI Chatbot Backend (Cloudflare Workers)

- Configuration lives in [wrangler.jsonc](./wrangler.jsonc).
- Set runtime secrets once via Wrangler CLI (or Cloudflare Dashboard):
  ```bash
  npx wrangler login
  npx wrangler secret put NVIDIA_API_KEY
  # Optional when TELEGRAM_ENABLED="true":
  npx wrangler secret put TELEGRAM_BOT_TOKEN
  npx wrangler secret put TELEGRAM_CHAT_ID
  ```
- Deploy manually with `npm run cf:deploy`, or push to `main` to trigger [.github/workflows/deploy-worker.yml](./.github/workflows/deploy-worker.yml) (requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub Repository Secrets).

### 2. Static Frontend (GitHub Pages)

- Set GitHub Repository Variable `VITE_AI_CHAT_ENDPOINT` to your Cloudflare Worker endpoint (e.g. `https://<worker>.<subdomain>.workers.dev/api/chat`).
- Push to `main` to trigger [.github/workflows/deploy.yml](./.github/workflows/deploy.yml), which builds `dist/` and deploys to the `gh-pages` branch.

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) and [docs/README.md](./docs/README.md) for full documentation.

---

## Credits & License

Originally adapted from [Vue Resume Template](https://github.com/ryanbalieiro/vue-resume-template) by Ryan Balieiro (MIT License).
