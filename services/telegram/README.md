# Telegram Service

This directory contains the Telegram bot logging service for the AI chatbot.

## Files

- `telegram.service.js` - Main Telegram service class with logging methods
- `telegram.types.js` - TypeScript-style type definitions and constants
- `conversation-id.js` - Conversation ID generation utilities
- `test-telegram.js` - Test script for verifying Telegram configuration
- `README.md` - This file

## Purpose

The Telegram service automatically forwards AI chatbot conversations to a private Telegram group for monitoring and logging purposes.

## Key Design Principles

1. **Non-blocking**: All Telegram operations are async and fire-and-forget
2. **Fault-tolerant**: Telegram errors never interrupt the main chatbot
3. **Secure**: Credentials are environment variables, never exposed to frontend
4. **Privacy-focused**: Only logs message content, not visitor metadata
5. **Split-aware**: Automatically splits long messages to fit Telegram limits

## Usage

### In Backend Code

```javascript
import {telegramService} from "./services/telegram/telegram.service.js"

// Log a user message (non-blocking)
telegramService.logUserMessage(conversationId, messageNumber, userContent)

// Log an AI response (non-blocking)
telegramService.logAIResponse(conversationId, messageNumber, aiContent, modelName)

// Log a custom event (non-blocking)
telegramService.logEvent("Custom event message")

// Check if enabled
if (telegramService.isEnabled()) {
    // Telegram is configured and enabled
}
```

### Testing

Run the test script to verify your configuration:

```bash
node services/telegram/test-telegram.js
```

This will send test messages to your configured Telegram group.

## Configuration

Set these environment variables in `.env`:

```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=-1001234567890
TELEGRAM_ENABLED=true
TELEGRAM_TIMEOUT_MS=5000
```

See `docs/TELEGRAM_CHAT_LOGGING.md` for complete setup instructions.

## Error Handling

All errors are caught and logged to console but never thrown:

```javascript
// This will never throw, even if Telegram fails
telegramService.logUserMessage(id, num, content)
```

Errors are logged with the `[Telegram]` prefix:
```
[Telegram] Send failed: 401
[Telegram] Request timeout after 5000ms
```

## Message Format

### User Message
```
🗣️ [USER MESSAGE]
📋 Conversation: chat-1234567890-abc123
🔢 Message #1
🕐 Time: 2024-12-21 15:30:00
💬 Message:
<content>
```

### AI Response
```
🤖 [AI RESPONSE]
📋 Conversation: chat-1234567890-abc123
🔢 Message #1
🕐 Time: 2024-12-21 15:30:05
🔧 Model: meta/llama-3.1-70b-instruct
💬 Response:
<content>
```

### Long Messages
Messages exceeding 4096 characters are automatically split:
```
[Part 1/3]
<first chunk>

[Part 2/3]
<second chunk>

[Part 3/3]
<third chunk>
```

## Security

- Never expose `TELEGRAM_BOT_TOKEN` in frontend code
- Never commit `.env` files with real credentials
- Use private Telegram groups, not public channels
- Only log content, not visitor metadata (IP, browser, etc.)
- Keep group membership restricted to trusted team members

## Performance

- Average overhead: < 5ms (async operation start only)
- Default timeout: 5 seconds
- No blocking: User always gets AI response first
- Fire-and-forget: Backend doesn't wait for Telegram responses

## Troubleshooting

If messages aren't appearing in Telegram:

1. Check `TELEGRAM_ENABLED=true`
2. Verify `TELEGRAM_BOT_TOKEN` is correct
3. Verify `TELEGRAM_CHAT_ID` is correct (negative for groups)
4. Ensure bot is added to your group
5. Check backend console for `[Telegram]` error messages
6. Run `node services/telegram/test-telegram.js`
7. See `docs/TELEGRAM_CHAT_LOGGING.md` for detailed troubleshooting

## Integration Points

The Telegram service is integrated into:
- `server.js` (local development Node backend)
- `cloudflare/handler.js` (Cloudflare Workers production backend via `createTelegramService(env)` and `ctx.waitUntil`)

Both backends share the same service formatting, chunk splitting, and fault-tolerant error handling.
