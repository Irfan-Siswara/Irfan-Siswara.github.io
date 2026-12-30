# API Integration

## API Configuration

The application is primarily a static, frontend-only resume site. Its existing resume data and EmailJS integration do not require a backend. A separate Node backend is used only for NVIDIA AI chat requests.

### External Services

| Service | Purpose | Configuration |
|---------|---------|---------------|
| EmailJS | Contact form email delivery | `public/data/sections/contact.json` |
| Analytics | Mock analytics endpoint | `https://admin.ryanbalieiro.com/api/analytics/moc` |
| NVIDIA NIM | AI chat completions | `server.js` / `cloudflare/worker.js`, `POST /api/chat` |

### EmailJS Configuration

The contact form uses EmailJS for client-side email sending. Configuration is in `public/data/sections/contact.json`:

```json
{
  "serviceId": "...",
  "templateId": "...",
  "userId": "..."
}
```

The EmailJS integration is implemented in `src/composables/emails.js`.

### Analytics

On app mount, a POST request is sent to `https://admin.ryanbalieiro.com/api/analytics/mock`. This is a mock/placeholder analytics endpoint.

## API Service Structure

There are no API service classes or axios instances. The application uses:

1. **Fetch API** — Used by `DataManager.vue` to load JSON files
2. **EmailJS SDK** — Used by `src/composables/emails.js` for contact form
3. **Fetch API** — Used for analytics POST on mount

## Available Endpoints Discovered in Frontend

| Endpoint | Method | Purpose | Source |
|----------|--------|---------|--------|
| `public/data/settings.json` | GET | Site settings | DataManager |
| `public/data/strings.json` | GET | UI strings (id/en) | DataManager |
| `public/data/profile.json` | GET | Profile info | DataManager |
| `public/data/categories.json` | GET | Skill categories | DataManager |
| `public/data/sections.json` | GET | Section definitions | DataManager |
| `public/data/sections/cover.json` | GET | Cover section data | DataManager |
| `public/data/sections/education.json` | GET | Education data | DataManager |
| `public/data/sections/experience.json` | GET | Experience data | DataManager |
| `public/data/sections/skills.json` | GET | Skills data | DataManager |
| `public/data/sections/portfolio.json` | GET | Portfolio data | DataManager |
| `public/data/sections/achievements.json` | GET | Achievements data | DataManager |
| `public/data/sections/contact.json` | GET | Contact form config | DataManager |
| `https://admin.ryanbalieiro.com/api/analytics/mock` | POST | Analytics event | App mount |

## HTTP Methods

| Method | Usage |
|--------|-------|
| GET | Loading JSON data files from `public/data/` |
| POST | Analytics event, EmailJS submission, or AI chat backend |
| PUT/PATCH/DELETE | Not used |

## Request and Response Formats

### JSON Data Files

All data files use JSON format with bilingual (id/en) locales:

```json
{
  "id": { "title": "...", "description": "..." },
  "en": { "title": "...", "description": "..." }
}
```

### EmailJS Request

```javascript
emailjs.send(serviceId, templateId, templateParams, userId)
```

### Analytics POST

```javascript
fetch('https://admin.ryanbalieiro.com/api/analytics/mock', {
  method: 'POST',
  body: JSON.stringify({...})
})
```

## Authentication Mechanism

**No authentication exists.** The application is a public static site with no user accounts, login, or API authentication.

- No auth tokens
- No API keys in frontend code
- No protected routes
- No session management

## Error Handling

### Data Loading Errors

If a JSON file fails to load, `DataManager` does not have explicit error handling for individual file failures. The application may render with missing data.

### Contact Form Errors

EmailJS submission errors are caught and displayed via `FeedbacksManager` toast notifications.

### Analytics Errors

Analytics POST failures are not explicitly handled (fire-and-forget).

### No Global Error Handler

There is no global error boundary or error handler. Errors are handled at the component level.

## Backend Integration Points

The AI chatbot uses `POST /api/chat` through `server.js` (local) or Cloudflare Workers (`cloudflare/worker.js` in production). This backend is separate from the static GitHub Pages deployment. It owns NVIDIA credentials and must not be replaced with frontend `VITE_NVIDIA_*` variables.

See `docs/AI_CHATBOT.md` for request validation, environment variables, limits, and deployment details.

### Telegram Logging Integration

An optional Telegram bot service logs all chat conversations to a private Telegram group. This integration is:

- **Independent**: Telegram failures never interrupt chatbot functionality
- **Non-blocking**: Logging happens asynchronously (fire-and-forget)
- **Secure**: Credentials are backend-only environment variables
- **Fault-tolerant**: All Telegram errors are caught and isolated

Configuration:
- `TELEGRAM_BOT_TOKEN` — Bot token from @BotFather
- `TELEGRAM_CHAT_ID` — Destination group/channel ID
- `TELEGRAM_ENABLED` — Enable/disable toggle
- `TELEGRAM_TIMEOUT_MS` — Request timeout

See `docs/TELEGRAM_CHAT_LOGGING.md` for complete setup instructions.

## Interceptors

**No HTTP interceptors exist.** Since there is no axios instance or API service layer, there are no request/response interceptors.