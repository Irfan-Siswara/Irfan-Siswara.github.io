# Telegram Bot Quick Setup Guide

This is a condensed version of the full Telegram setup. For detailed documentation, see [TELEGRAM_CHAT_LOGGING.md](./TELEGRAM_CHAT_LOGGING.md).

## 5-Minute Setup

### Step 1: Create Your Bot (2 minutes)

1. Open Telegram and find `@BotFather`
2. Send: `/newbot`
3. Choose a name: `My Portfolio Logger` (or anything you like)
4. Choose a username: `myportfolio_logger_bot` (must end with `_bot`)
5. Copy the token that looks like: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`

### Step 2: Create Private Group (1 minute)

1. Create a new Telegram group
2. Add your bot to the group (search for its username)
3. Make the group private
4. Optionally make your bot an admin

### Step 3: Get Chat ID (1 minute)

**Option A - Using getUpdates:**
1. Send any message to your group
2. Visit in browser: `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`
3. Find `"chat":{"id":-1001234567890`
4. Copy the negative number (e.g., `-1001234567890`)

**Option B - Using a bot:**
1. Add `@userinfobot` to your group
2. It will show the chat ID
3. Remove the bot after

### Step 4: Configure Environment (1 minute)

Edit your `.env` file:

```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=-1001234567890
TELEGRAM_ENABLED=true
```

### Step 5: Test It

```bash
# Restart your backend
npm run dev

# Or run the test script
node services/telegram/test-telegram.js
```

Send a chat message on your website and check your Telegram group!

## Common Issues

| Problem | Solution |
|---------|----------|
| No messages appearing | Check bot is in group, `TELEGRAM_ENABLED=true` |
| 401 Unauthorized | Wrong `TELEGRAM_BOT_TOKEN` |
| 400 Bad Request | Wrong `TELEGRAM_CHAT_ID` (don't forget negative sign for groups) |
| Bot not in group | Add bot to group by username |

## Disabling Telegram

Set in `.env`:
```env
TELEGRAM_ENABLED=false
```

The chatbot will work normally without Telegram.

## Important Security Notes

- ✅ **DO**: Keep your bot token secret
- ✅ **DO**: Use a private group
- ✅ **DO**: Add `.env` to `.gitignore`
- ❌ **DON'T**: Commit your `.env` file
- ❌ **DON'T**: Expose token in frontend code
- ❌ **DON'T**: Use public channels for logs

## What Gets Logged

- ✅ User messages
- ✅ AI responses
- ✅ Conversation ID (randomly generated)
- ✅ Timestamp
- ✅ Model name

## What Does NOT Get Logged

- ❌ IP addresses
- ❌ Browser information
- ❌ Cookies
- ❌ Authentication tokens
- ❌ Personal identifying information

## Full Documentation

For detailed troubleshooting, advanced configuration, testing scenarios, and security considerations, see:

- [TELEGRAM_CHAT_LOGGING.md](./TELEGRAM_CHAT_LOGGING.md) - Complete documentation
- [../services/telegram/README.md](../services/telegram/README.md) - Service architecture

## Support

- Check backend console for `[Telegram]` error messages
- Run test script: `node services/telegram/test-telegram.js`
- See [TELEGRAM_CHAT_LOGGING.md](./TELEGRAM_CHAT_LOGGING.md) troubleshooting section
