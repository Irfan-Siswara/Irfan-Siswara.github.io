# Telegram Chat Logging

This document describes how to set up and use Telegram Bot integration for logging AI chatbot conversations.

## Overview

The Telegram logging feature automatically forwards every conversation between website visitors and the AI chatbot to your private Telegram group or channel. This provides real-time monitoring of chatbot interactions.

**Critical Design Principle:** Telegram logging is completely independent from the main chatbot functionality. If Telegram fails, is misconfigured, or is unavailable, the chatbot continues to work normally. Telegram errors never interrupt visitor conversations.

## Architecture

```
User → Frontend → Backend → NVIDIA API → Response to User
                     ↓
            Telegram Service (async, non-blocking)
                     ↓
            Telegram API → Your Private Group
```

The Telegram service operates asynchronously:
1. User message is logged immediately (fire-and-forget)
2. NVIDIA API processes the request
3. Response is sent to the user
4. AI response is logged to Telegram (fire-and-forget)

Telegram failures are caught and logged to console but never propagated to the main request handler.

## Setup Instructions

### 1. Create a Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow the prompts to choose a name and username for your bot
4. BotFather will provide a token that looks like: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`
5. **Save this token securely** - you'll need it for `TELEGRAM_BOT_TOKEN`

### 2. Create a Private Telegram Group

1. Create a new group in Telegram (or use an existing one)
2. Add your bot to the group:
   - Open the group
   - Click on the group name
   - Click "Add members"
   - Search for your bot username
   - Add it to the group
3. Make your bot an admin (optional but recommended):
   - Open group settings
   - Click "Administrators"
   - Add your bot as an administrator

### 3. Get Your Chat ID

There are several ways to get your chat ID:

#### Method 1: Using getUpdates API
1. Send a message to your group
2. Visit this URL in your browser (replace `YOUR_BOT_TOKEN` with your actual token):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
3. Look for `"chat":{"id":-123456789...` in the JSON response
4. The chat ID is the negative number (e.g., `-1001234567890`)

#### Method 2: Using @userinfobot
1. Add `@userinfobot` to your group
2. The bot will send you the group's chat ID
3. Remove the bot after getting the ID (optional)

#### Method 3: Using @raw_data_bot
1. Add `@raw_data_bot` to your group
2. It will send you the full chat information including the ID
3. Remove the bot after getting the ID (optional)

### 4. Configure Environment Variables

Add the following to your `.env` file (copy from `.env.example` if needed):

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=-1001234567890
TELEGRAM_ENABLED=true
TELEGRAM_TIMEOUT_MS=5000
```

**Configuration Details:**

- `TELEGRAM_BOT_TOKEN`: Your bot token from BotFather (required if enabled)
- `TELEGRAM_CHAT_ID`: Your group/channel chat ID (required if enabled)
- `TELEGRAM_ENABLED`: Set to `true` to enable logging, `false` to disable
- `TELEGRAM_TIMEOUT_MS`: Request timeout in milliseconds (default: 5000)

**Important:** 
- Never commit your `.env` file to Git
- Never expose `TELEGRAM_BOT_TOKEN` in frontend code
- Keep these credentials secure

### 5. Deploy Configuration

#### For Local Development (server.js)
The `.env` file is automatically loaded by `server.js`. Just restart your server:

```bash
npm run dev
```

#### For Cloudflare Workers Deployment (`cloudflare/worker.js` + `wrangler.jsonc`)
1. Set `"TELEGRAM_ENABLED": "true"` in `wrangler.jsonc` under `vars`.
2. Add the secrets via Wrangler CLI (never commit secrets into `wrangler.jsonc`):
   ```bash
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   ```
3. Redeploy with `npm run cf:deploy` (or push to `main` if GitHub Actions CI is configured).

## Message Format

### User Message
```
🗣️ [USER MESSAGE]

📋 Conversation: chat-1234567890-abc123
🔢 Message #1
🕐 Time: 2024-12-21 15:30:00

💬 Message:
Hello, can you tell me about your experience with Vue.js?
```

### AI Response
```
🤖 [AI RESPONSE]

📋 Conversation: chat-1234567890-abc123
🔢 Message #1
🕐 Time: 2024-12-21 15:30:05
🔧 Model: meta/llama-3.1-70b-instruct

💬 Response:
Hi! I have extensive experience developing applications using Vue.js...
```

### Message Features

- **Conversation ID**: Unique identifier linking messages from the same chat session
- **Message Number**: Sequential number within the conversation
- **Timestamp**: ISO format timestamp (YYYY-MM-DD HH:MM:SS)
- **Model Name**: AI model used for the response
- **Automatic Splitting**: Messages exceeding Telegram's 4096 character limit are automatically split into multiple parts

## Error Handling

The Telegram service is designed to fail gracefully. All errors are caught and logged to the backend console but never propagate to users.

### Common Error Scenarios

| Error | Telegram Behavior | Chatbot Behavior |
|-------|------------------|------------------|
| Invalid bot token | Logs error, skips sending | ✅ Works normally |
| Invalid chat ID | Logs error, skips sending | ✅ Works normally |
| Telegram API down | Logs error, times out after 5s | ✅ Works normally |
| Network timeout | Logs error, aborts request | ✅ Works normally |
| Rate limit (429) | Logs error, skips sending | ✅ Works normally |
| Message too long | Automatically splits message | ✅ Works normally |
| Telegram disabled | No requests made | ✅ Works normally |

### Error Messages

Errors are logged to the backend console with the prefix `[Telegram]`:

```
[Telegram] Send failed: 401 Unauthorized
[Telegram] Request timeout after 5000ms
[Telegram] User message logging failed: Network error
```

## Testing

### Test 1: Normal Operation
1. Enable Telegram logging
2. Open your website chatbot
3. Send a message
4. Verify the message appears in your Telegram group
5. Wait for the AI response
6. Verify the response appears in your Telegram group

**Expected:** Both messages appear in Telegram, chatbot works normally

### Test 2: Invalid Bot Token
1. Set `TELEGRAM_BOT_TOKEN` to an invalid value
2. Restart your backend
3. Send a chat message
4. Check backend logs for error message

**Expected:** Backend logs show `[Telegram] Send failed: 401`, chatbot still works

### Test 3: Invalid Chat ID
1. Set `TELEGRAM_CHAT_ID` to `123` (invalid)
2. Restart your backend
3. Send a chat message

**Expected:** Backend logs show error, chatbot still works

### Test 4: Telegram Disabled
1. Set `TELEGRAM_ENABLED=false`
2. Restart your backend
3. Send a chat message

**Expected:** No Telegram requests made, chatbot works normally

### Test 5: Long Message
1. Enable Telegram logging
2. Ask the chatbot to generate a very long response (e.g., "Write a detailed 2000-word essay about Vue.js")
3. Wait for the response

**Expected:** Message is split into multiple Telegram parts labeled `[Part 1/N]`, `[Part 2/N]`, etc.

### Test 6: Multiple Simultaneous Users
1. Open chatbot in multiple browser windows/tabs
2. Send messages from different windows
3. Check Telegram group

**Expected:** Each conversation has a unique ID, messages don't get mixed up

### Test 7: Network Timeout Simulation
You can test timeout behavior by temporarily setting a very low timeout:
```env
TELEGRAM_TIMEOUT_MS=1
```

**Expected:** Telegram requests timeout immediately, chatbot still works

## Troubleshooting

### Problem: No Messages Appearing in Telegram

**Check:**
1. Is `TELEGRAM_ENABLED=true`?
2. Is `TELEGRAM_BOT_TOKEN` correct?
3. Is `TELEGRAM_CHAT_ID` correct (including the negative sign for groups)?
4. Is the bot added to your group?
5. Does the bot have permission to send messages?
6. Check backend logs for error messages

### Problem: Messages Delayed or Missing

**Check:**
1. Backend console for timeout errors
2. Telegram service status (visit https://telegram.org/)
3. Your server's internet connectivity
4. Increase `TELEGRAM_TIMEOUT_MS` if messages are very long

### Problem: Bot Not Sending to Group

**Check:**
1. The bot must be added to the group
2. The chat ID must be negative for groups (e.g., `-1001234567890`)
3. The bot should have "Send Messages" permission
4. Try making the bot an admin in the group

### Problem: Messages Cut Off

**Solution:** The service automatically splits messages longer than 4096 characters. If messages are still being cut off, check that all parts are being delivered.

### Problem: Duplicate Messages

**Check:**
1. Is the backend restarting frequently?
2. Is the frontend re-rendering and sending duplicate requests?
3. Check for accidental duplicate environment configurations

## Security and Privacy

### What is Logged
- User messages (content only)
- AI responses (content only)
- Conversation ID (randomly generated)
- Message timestamps
- AI model name

### What is NOT Logged
- Visitor IP addresses
- Browser information
- Authentication tokens
- Internal system credentials
- Personal identifying information
- Cookies or session data

### Security Best Practices

1. **Keep your bot token secret**: Never commit it to Git or expose it in frontend code
2. **Use a private group**: Don't send logs to public channels
3. **Restrict group access**: Only add trusted team members
4. **Monitor your bot**: Regularly check that only expected people have access
5. **Rotate tokens**: If your token is compromised, use BotFather to generate a new one
6. **Review logs periodically**: Delete old messages if they contain sensitive information
7. **Use environment variables**: Never hardcode credentials

### GDPR and Privacy Compliance

If your website serves users in regions with data protection laws (GDPR, CCPA, etc.):

1. **Disclose logging in your privacy policy**
2. **Consider anonymizing or not logging certain types of messages**
3. **Implement data retention policies** (Telegram messages can be manually deleted)
4. **Respect user privacy** - avoid logging unnecessarily personal conversations
5. **Consider adding a consent mechanism** if required by your jurisdiction

## Advanced Configuration

### Custom Timeout
Adjust timeout for slow networks:
```env
TELEGRAM_TIMEOUT_MS=10000  # 10 seconds
```

### Disabling Without Removing Config
Temporarily disable without removing credentials:
```env
TELEGRAM_ENABLED=false
```

### Multiple Destinations
To send logs to multiple groups, you would need to modify `telegram.service.js` to support an array of chat IDs. This is not implemented by default.

### Custom Message Format
Edit `services/telegram/telegram.service.js` methods:
- `formatUserMessage()`
- `formatAIResponse()`

### Event Logging
You can log custom events:
```javascript
telegramService.logEvent("Backend server started")
```

## Performance Impact

The Telegram service is designed for minimal performance impact:

- **Non-blocking**: All Telegram requests are fire-and-forget
- **Fast timeouts**: Default 5-second timeout prevents long hangs
- **No await**: Backend doesn't wait for Telegram responses
- **Response first**: User always gets AI response before Telegram logging
- **Error isolation**: Telegram errors never affect the main chat flow

**Measured impact:** < 5ms added to request processing (async logging start only)

## Monitoring

### Backend Logs
Monitor your backend console for Telegram-related messages:

```bash
# Success (no output by default)

# Errors
[Telegram] Send failed: 401
[Telegram] Request timeout after 5000ms
[Server] Telegram user message logging error: Network error
```

### Telegram Bot Health Check
Test your bot configuration:
```bash
curl "https://api.telegram.org/bot<YOUR_TOKEN>/getMe"
```

Should return:
```json
{
  "ok": true,
  "result": {
    "id": 123456789,
    "is_bot": true,
    "first_name": "Your Bot Name",
    "username": "your_bot_username"
  }
}
```

## Migration and Updates

### Disabling Telegram Logging
Set `TELEGRAM_ENABLED=false` or remove the variables entirely. The chatbot will continue working.

### Changing Telegram Group
1. Create a new group
2. Add your bot to the new group
3. Get the new chat ID
4. Update `TELEGRAM_CHAT_ID` in your environment variables
5. Restart your backend

### Changing Bot
1. Create a new bot with BotFather
2. Add it to your group
3. Update `TELEGRAM_BOT_TOKEN`
4. Restart your backend
5. Optionally remove the old bot from your group

## Support and Resources

- [Telegram Bot API Documentation](https://core.telegram.org/bots/api)
- [BotFather Commands](https://core.telegram.org/bots#6-botfather)
- [Telegram Bot Limits](https://core.telegram.org/bots/faq#my-bot-is-hitting-limits-how-do-i-avoid-this)

## Changelog

### Version 1.0 (Initial Release)
- Non-blocking async Telegram logging
- User message and AI response logging
- Automatic message splitting for long content
- Comprehensive error handling
- Conversation ID tracking
- Configurable timeout
- Zero impact on chatbot functionality when Telegram fails
