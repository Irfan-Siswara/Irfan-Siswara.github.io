# AI Chatbot

The portfolio includes a floating AI assistant available across all hash-based sections. The chatbot speaks directly as Irfan Siswara in the first person, powered by a structured persona knowledge base.

## Architecture

- Frontend widget: `src/vue/components/chatbot/AIChatbot.vue`
- Message list: `ChatMessages.vue`
- Input: `ChatInput.vue`
- Frontend API client: `chatbot.service.js`
- Shared chat core: `services/chat/chat.service.js`
- Production backend (Cloudflare Workers): `cloudflare/worker.js` + `cloudflare/handler.js` + `wrangler.jsonc`
- Local backend: `server.js` (Node HTTP server on port 8787)
- Persona knowledge base: `docs/ai-persona/`
- NVIDIA API credentials are only read by the backend; they must never use a `VITE_` prefix.

The widget is mounted once in `src/vue/stack/App.vue`, so it does not duplicate during hash navigation.

## Persona Integration

The chatbot uses a first-person system prompt loaded from `docs/ai-persona/SYSTEM_PROMPT.md`, which is generated from the persona knowledge base files:

- `IDENTITY.md` — Personal introduction and professional identity (first-person)
- `EDUCATION.md` — Academic background (first-person)
- `EXPERIENCE.md` — Work experience and responsibilities (first-person)
- `TECHNICAL_SKILLS.md` — Programming languages, frameworks, databases, tools (first-person)
- `PROJECTS.md` — Projects, technologies, contributions (first-person)
- `ACHIEVEMENTS.md` — Awards and certifications (first-person)
- `PERSONALITY.md` — Communication characteristics and professional values (first-person)
- `COMMUNICATION_STYLE.md` — How to communicate with visitors (first-person)
- `CAREER_GOALS.md` — Professional interests and career objectives (first-person)

The backend loads `SYSTEM_PROMPT.md` at startup and prepends it to every NVIDIA API request as the system message. Client-provided system prompts are stripped.

See `docs/AI_PERSONA_GUIDE.md` for details on the persona structure and how to update personal information.

## Backend Endpoint

`POST /api/chat`

Request:

```json
{
  "messages": [
    {"role": "user", "content": "Tell me about Irfan Siswara's background."}
  ]
}
```

Response:

```json
{
  "success": true,
  "data": {
    "role": "assistant",
    "content": "Hi, I'm Irfan Siswara, a Full-Stack Developer..."
  }
}
```

The backend prepends the persona-controlled system prompt and removes any client-provided system prompts. It validates roles and message lengths and returns friendly upstream errors.

## NVIDIA Configuration

Set these backend environment variables:

```text
NVIDIA_API_KEY=
NVIDIA_MODEL=
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_TIMEOUT_MS=30000
```

`NVIDIA_MODEL` must identify a chat-completions model.

For local development:

1. Copy `.env.example` to `.env` and fill in the NVIDIA values.
2. Run `npm run dev` (runs Vite + backend server concurrently via `concurrently`).
3. Vite proxies `/api` to `http://127.0.0.1:8787`.

`npm run preview` only serves the static frontend. For production, deploy the Cloudflare Worker via `npm run cf:deploy` (`wrangler.jsonc`) and set `VITE_AI_CHAT_ENDPOINT` in GitHub Repository Variables to `https://<worker-subdomain>.workers.dev/api/chat`. See `docs/DEPLOYMENT.md` for full setup steps.

## Limits and Security

- Maximum conversation messages: `CHAT_MAX_HISTORY` (default 12)
- Maximum message length: `CHAT_MAX_MESSAGE_LENGTH` (default 4000)
- Per-IP request limit: `CHAT_RATE_LIMIT` (default 20 per 10 minutes)
- Request timeout: `NVIDIA_TIMEOUT_MS` (default 30000)
- CORS: `CORS_ORIGIN` (comma-separated origins)
- Conversation history remains in memory only and is cleared on refresh or New Chat.

AI Markdown is rendered with `marked` and sanitized with DOMPurify. API keys are never sent to the frontend or persisted in browser storage.

## Widget Features

- Floating button and responsive chat window
- Enter to send and Shift+Enter for a newline
- User/assistant message layout
- Loading and friendly error states
- Markdown, tables, lists, inline code and code blocks
- Copy response
- Regenerate last response
- New Chat and Clear Conversation

## Troubleshooting

- `503`: verify `NVIDIA_API_KEY` and `NVIDIA_MODEL`
- `429`: request limit reached; adjust or wait for the configured window
- `502`/`504`: upstream NVIDIA service or timeout issue
- `404 /api/chat`: start `server.js` or configure the production endpoint
- Persona not loading: verify `docs/ai-persona/SYSTEM_PROMPT.md` exists and is readable by the backend
- Third-person responses: verify `SYSTEM_PROMPT.md` uses first-person language and does not contain old third-person persona instructions

