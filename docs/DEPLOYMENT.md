## Deployment

This project uses a split deployment architecture:

1. **Static Frontend** -> **GitHub Pages** (`https://irfan-siswara.github.io`)
2. **AI Chatbot Backend** -> **Cloudflare Workers** (`https://irfan-portfolio-chatbot.<your-subdomain>.workers.dev`)

---

### Part 1: Deploy AI Chatbot Backend to Cloudflare Workers

1. **Configure `wrangler.jsonc`**:
   - `main = "cloudflare/worker.js"` bundles the Worker together with `docs/ai-persona/SYSTEM_PROMPT.md`.
   - Verify `vars` in `wrangler.jsonc`:
     - `NVIDIA_MODEL`: model ID (default: `meta/llama-3.1-8b-instruct`)
     - `CORS_ORIGIN`: allowed frontend origins, e.g. `https://irfan-siswara.github.io,http://localhost:5173`
   - `observability` is enabled with Workers Logs and Traces (`redact_query_string: true`).

2. **Authenticate Wrangler (first time)**:
   ```bash
   npx wrangler login
   ```

3. **Set Cloudflare Secrets**:
   ```bash
   npx wrangler secret put NVIDIA_API_KEY
   ```
   Optional (if enabling Telegram conversation logging in `wrangler.jsonc` by setting `"TELEGRAM_ENABLED": "true"`):
   ```bash
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   ```

4. **Test Locally with Wrangler (optional)**:
   - Copy `.dev.vars.example` to `.dev.vars` and fill in `NVIDIA_API_KEY`.
   - Run:
     ```bash
     npm run cf:dev
     ```

5. **Deploy the Worker**:
   ```bash
   npm run cf:deploy
   ```
   Note the deployed URL returned by Wrangler (for example `https://irfan-portfolio-chatbot.<your-subdomain>.workers.dev`).
   - Health check: `GET https://irfan-portfolio-chatbot.<your-subdomain>.workers.dev/health`
   - Chat endpoint: `POST https://irfan-portfolio-chatbot.<your-subdomain>.workers.dev/api/chat`

6. **Optional Automated Worker Deploys via GitHub Actions**:
   - `.github/workflows/deploy-worker.yml` deploys automatically when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set in GitHub Repository Secrets.

---

### Part 2: Deploy Static Frontend to GitHub Pages

1. **Vite configuration (`vite.config.js`)**:
   - For a user/root GitHub Pages repo (`Irfan-Siswara.github.io`), keep `base: '/'`.
   - If deploying under a project subpath (e.g. `https://<user>.github.io/<repo>/`), set `base: '/<repo>/'`.

2. **Set the Chatbot Endpoint in GitHub Repository Variables**:
   - Go to `Your Repo > Settings > Secrets and variables > Actions > Variables`.
   - Create a repository variable named `VITE_AI_CHAT_ENDPOINT` with your Cloudflare Worker URL:
     ```text
     https://irfan-portfolio-chatbot.<your-subdomain>.workers.dev/api/chat
     ```
   - `.github/workflows/deploy.yml` injects `VITE_AI_CHAT_ENDPOINT` into `npm run build` automatically.

3. **Enable GitHub Actions & Pages**:
   - Go to `Your Repo > Settings > Actions > General`:
     - Under **Actions permissions**, select **"Allow all actions and reusable workflows"**.
     - Under **Workflow permissions**, enable **"Read and write permissions"**.
   - Push to `main` (or trigger **"Deploy portfolio to GitHub Pages"** in the **Actions** tab).
   - Go to `Your Repo > Settings > Pages`, set the **source branch** to `gh-pages`, and save.

4. **Local Build Preview**:
   ```bash
   npm run build
   npm run preview
   ```
