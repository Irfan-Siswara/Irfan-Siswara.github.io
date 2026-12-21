# Telegram Bot Deployment Checklist

Use this checklist to ensure your Telegram integration is properly deployed.

## Pre-Deployment Setup

### ✅ Telegram Bot Creation
- [ ] Created bot with @BotFather
- [ ] Received bot token (format: `123456789:ABCdef...`)
- [ ] Saved bot token securely
- [ ] Created private Telegram group
- [ ] Added bot to the group
- [ ] (Optional) Made bot an admin in the group

### ✅ Telegram Configuration
- [ ] Obtained chat ID using one of these methods:
  - [ ] getUpdates API: `https://api.telegram.org/bot<TOKEN>/getUpdates`
  - [ ] @userinfobot
  - [ ] @raw_data_bot
- [ ] Verified chat ID is negative for groups (e.g., `-1001234567890`)
- [ ] Tested bot can send messages to the group

## Local Development Setup

### ✅ Environment Configuration
- [ ] Created `.env` file from `.env.example`
- [ ] Added `TELEGRAM_BOT_TOKEN=<your_token>`
- [ ] Added `TELEGRAM_CHAT_ID=<your_chat_id>`
- [ ] Set `TELEGRAM_ENABLED=true`
- [ ] (Optional) Configured `TELEGRAM_TIMEOUT_MS=5000`
- [ ] Verified `.env` is in `.gitignore`
- [ ] Never committed `.env` to Git

### ✅ Local Testing
- [ ] Ran `npm install` (no new dependencies needed)
- [ ] Ran `npm run test:telegram` successfully
- [ ] Verified test messages appeared in Telegram group
- [ ] Ran `npm run dev` successfully
- [ ] Tested chatbot on `http://localhost:5173`
- [ ] Verified user message appeared in Telegram
- [ ] Verified AI response appeared in Telegram
- [ ] Checked backend console for `[Telegram]` messages
- [ ] Confirmed no errors in backend console

## Production Deployment (Vercel)

### ✅ Vercel Configuration
- [ ] Logged into Vercel dashboard
- [ ] Navigated to project settings
- [ ] Opened "Environment Variables" section
- [ ] Added `TELEGRAM_BOT_TOKEN` (all environments or production only)
- [ ] Added `TELEGRAM_CHAT_ID` (all environments or production only)
- [ ] Added `TELEGRAM_ENABLED=true` (or `false` to disable)
- [ ] Added `TELEGRAM_TIMEOUT_MS=5000` (optional)
- [ ] Saved all environment variables

### ✅ Deployment
- [ ] Committed code changes to Git
- [ ] Pushed to GitHub/GitLab/Bitbucket
- [ ] Triggered Vercel deployment
- [ ] Deployment completed successfully
- [ ] No build errors

### ✅ Production Testing
- [ ] Visited production website
- [ ] Opened AI chatbot
- [ ] Sent a test message
- [ ] Received AI response in browser
- [ ] Verified message appeared in Telegram group
- [ ] Verified AI response appeared in Telegram group
- [ ] Checked Vercel logs for `[Telegram]` messages
- [ ] Confirmed no errors in Vercel logs

## Other Platform Deployment

### ✅ Generic Node.js Platform
- [ ] Added environment variables to platform:
  - [ ] `TELEGRAM_BOT_TOKEN`
  - [ ] `TELEGRAM_CHAT_ID`
  - [ ] `TELEGRAM_ENABLED`
  - [ ] `TELEGRAM_TIMEOUT_MS` (optional)
- [ ] Deployed application
- [ ] Tested chatbot functionality
- [ ] Verified Telegram logging works
- [ ] Checked platform logs

## Security Verification

### ✅ Credential Security
- [ ] `.env` file not committed to Git
- [ ] `.env.example` has empty values only
- [ ] Bot token not visible in browser DevTools
- [ ] Bot token not visible in API responses
- [ ] Bot token not visible in frontend source code
- [ ] Bot token not logged to console in plain text
- [ ] Environment variables configured in platform dashboard only

### ✅ Privacy Compliance
- [ ] Only message content is logged (no IP, browser info)
- [ ] Privacy policy updated (if required by jurisdiction)
- [ ] Telegram group is private
- [ ] Group membership restricted to trusted team members

## Functionality Verification

### ✅ Normal Operation
- [ ] User can send messages
- [ ] AI responds normally
- [ ] Messages appear in Telegram with correct format
- [ ] Conversation IDs are unique
- [ ] Timestamps are accurate
- [ ] Model name is included in AI responses

### ✅ Error Scenarios
Test that chatbot continues working when Telegram fails:

- [ ] Invalid bot token → Chatbot works, error logged
- [ ] Invalid chat ID → Chatbot works, error logged
- [ ] `TELEGRAM_ENABLED=false` → Chatbot works, no Telegram requests
- [ ] Network timeout → Chatbot works, timeout logged

### ✅ Long Messages
- [ ] Long user messages (>4096 chars) split correctly
- [ ] Long AI responses (>4096 chars) split correctly
- [ ] All parts labeled `[Part 1/N]`, `[Part 2/N]`, etc.
- [ ] No content lost in splitting

### ✅ Multiple Users
- [ ] Multiple users can chat simultaneously
- [ ] Conversations have unique IDs
- [ ] Messages don't get mixed up
- [ ] Telegram shows correct conversation associations

## Monitoring Setup

### ✅ Log Monitoring
- [ ] Backend logs accessible
- [ ] Can filter for `[Telegram]` messages
- [ ] Can filter for `[Server]` or `[Vercel]` messages
- [ ] Alert system configured for errors (optional)

### ✅ Telegram Group
- [ ] Group notifications configured
- [ ] Group accessible on mobile
- [ ] Messages readable and formatted correctly
- [ ] Can identify conversations by ID

## Documentation Review

### ✅ Team Documentation
- [ ] Team members know Telegram integration exists
- [ ] Setup guide shared with team
- [ ] Bot credentials stored securely (password manager)
- [ ] Telegram group shared with relevant team members
- [ ] Troubleshooting guide accessible

## Rollback Plan

### ✅ Disable Telegram (if needed)
Know how to disable without breaking chatbot:

**Method 1: Environment Variable**
- [ ] Set `TELEGRAM_ENABLED=false`
- [ ] Restart backend / redeploy

**Method 2: Remove Variables**
- [ ] Delete Telegram environment variables
- [ ] Restart backend / redeploy

**Result:**
- [ ] Chatbot continues working
- [ ] No Telegram requests made
- [ ] No errors in logs

## Post-Deployment

### ✅ Maintenance
- [ ] Monitor Telegram group for first 24 hours
- [ ] Check backend logs for errors
- [ ] Verify message volume is as expected
- [ ] Clean up old messages periodically (manual)
- [ ] Review bot token security periodically
- [ ] Update documentation if changes made

### ✅ Performance
- [ ] No increase in user-facing latency
- [ ] Backend response times normal
- [ ] No Telegram-related slowdowns
- [ ] Rate limits not exceeded

## Troubleshooting Quick Fixes

If Telegram stops working:

1. **Check enabled status**
   ```bash
   # In backend logs
   [Telegram] TELEGRAM_ENABLED is true but credentials are missing
   ```
   → Verify environment variables are set

2. **Check authentication**
   ```bash
   [Telegram] Send failed: 401
   ```
   → Verify `TELEGRAM_BOT_TOKEN` is correct

3. **Check chat ID**
   ```bash
   [Telegram] Send failed: 400
   ```
   → Verify `TELEGRAM_CHAT_ID` is correct (negative for groups)

4. **Check network**
   ```bash
   [Telegram] Request timeout after 5000ms
   ```
   → Check network connectivity, increase timeout

5. **Check bot membership**
   - Ensure bot is still in the group
   - Ensure bot hasn't been banned/kicked

## Sign-Off

Deployment completed by: ________________

Date: ________________

Telegram integration status:
- [ ] ✅ Enabled and working
- [ ] ⚠️ Disabled intentionally
- [ ] ❌ Not configured

Notes:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

## Quick Reference

**Documentation:**
- Quick setup: `docs/TELEGRAM_QUICK_SETUP.md`
- Full guide: `docs/TELEGRAM_CHAT_LOGGING.md`
- Service docs: `services/telegram/README.md`

**Commands:**
- Test: `npm run test:telegram`
- Dev: `npm run dev`
- Build: `npm run build`

**Key Files:**
- Local: `server.js`
- Vercel: `api/chat.js`
- Service: `services/telegram/telegram.service.js`
- Config: `.env` (local) or Vercel dashboard (production)
