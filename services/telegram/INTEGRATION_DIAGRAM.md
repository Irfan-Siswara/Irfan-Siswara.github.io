# Telegram Integration Architecture Diagram

## Request Flow with Telegram Logging

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Website Visitor                               │
└─────────────────┬───────────────────────────────────────────────────┘
                  │
                  │ 1. Send chat message
                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Vue Frontend (AIChatbot.vue)                    │
│                   src/vue/components/chatbot/                        │
└─────────────────┬───────────────────────────────────────────────────┘
                  │
                  │ 2. POST /api/chat
                  │    {messages: [...]}
                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│              Backend (server.js / cloudflare/handler.js)              │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 3. Generate Conversation ID                                  │   │
│  │    conversationId = "chat-1703175000-abc123"                 │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 4. Log User Message to Telegram (NON-BLOCKING)              │   │
│  │    ┌──────────────────────────────────────────────┐         │   │
│  │    │ try {                                         │         │   │
│  │    │   telegramService.logUserMessage(...)        │         │   │
│  │    │ } catch { /* silent */ }                     │         │   │
│  │    └──────────────────────────────────────────────┘         │   │
│  │    ⚡ Fire-and-forget, never awaited                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 5. Call NVIDIA API (MAIN FLOW)                              │   │
│  │    ⏳ Await response from NVIDIA                            │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 6. Send Response to User (CRITICAL PATH)                    │   │
│  │    ✅ User receives AI response immediately                 │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 7. Log AI Response to Telegram (NON-BLOCKING)               │   │
│  │    ┌──────────────────────────────────────────────┐         │   │
│  │    │ try {                                         │         │   │
│  │    │   telegramService.logAIResponse(...)         │         │   │
│  │    │ } catch { /* silent */ }                     │         │   │
│  │    └──────────────────────────────────────────────┘         │   │
│  │    ⚡ Fire-and-forget, never awaited                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
└───────────────────┬─────────────────┬───────────────────────────────┘
                    │                 │
                    │                 │ (async, independent)
                    │                 ▼
                    │    ┌────────────────────────────────────┐
                    │    │   Telegram Service                 │
                    │    │   services/telegram/               │
                    │    │                                    │
                    │    │  ┌──────────────────────────────┐ │
                    │    │  │ Split long messages          │ │
                    │    │  │ Format with emojis           │ │
                    │    │  │ POST to Telegram API         │ │
                    │    │  │ Timeout: 5s                  │ │
                    │    │  │ Catch all errors             │ │
                    │    │  └──────────────────────────────┘ │
                    │    │                                    │
                    │    └────────────┬───────────────────────┘
                    │                 │
                    │                 │ (if Telegram available)
                    │                 ▼
                    │    ┌────────────────────────────────────┐
                    │    │   Telegram API                     │
                    │    │   api.telegram.org                 │
                    │    └────────────┬───────────────────────┘
                    │                 │
                    │                 ▼
                    │    ┌────────────────────────────────────┐
                    │    │   Your Private Telegram Group      │
                    │    │   📱 Messages appear here          │
                    │    └────────────────────────────────────┘
                    │
                    │ 8. Response returned
                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Vue Frontend                                    │
│                   Display AI response                                │
└─────────────────┬───────────────────────────────────────────────────┘
                  │
                  │ 9. User sees response
                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        Website Visitor                               │
│                   ✅ Chat works normally                            │
└─────────────────────────────────────────────────────────────────────┘
```

## Error Scenarios

### Scenario 1: Telegram API Fails (401, 403, 429, 500, etc.)

```
User → Frontend → Backend
                    │
                    ├─ Telegram.log() [FAILS] ❌
                    │  └─ Error caught, logged to console
                    │  └─ Never propagated
                    │
                    ├─ NVIDIA API [SUCCESS] ✅
                    │  └─ Continues normally
                    │
                    └─ Response sent to user ✅

Result: User gets response, Telegram silently fails
```

### Scenario 2: Telegram Network Timeout

```
User → Frontend → Backend
                    │
                    ├─ Telegram.log() [TIMEOUT] ⏱️
                    │  └─ Aborts after 5 seconds
                    │  └─ Error caught, logged
                    │
                    ├─ NVIDIA API [SUCCESS] ✅
                    │  └─ Continues normally
                    │
                    └─ Response sent to user ✅

Result: User unaffected by Telegram timeout
```

### Scenario 3: Invalid Telegram Credentials

```
User → Frontend → Backend
                    │
                    ├─ Telegram.isEnabled() → false
                    │  └─ No request made
                    │
                    ├─ NVIDIA API [SUCCESS] ✅
                    │  └─ Continues normally
                    │
                    └─ Response sent to user ✅

Result: Chatbot works, Telegram disabled
```

### Scenario 4: Long Message Splitting

```
User sends long message (5000 characters)
                    ↓
Backend generates response (6000 characters)
                    ↓
Telegram Service
    ├─ Detect: 6000 > 4096 limit
    ├─ Split into 2 parts
    ├─ Send Part 1/2
    ├─ Delay 100ms
    └─ Send Part 2/2
                    ↓
Telegram Group receives both parts
```

## Component Relationships

```
┌──────────────────────────────────────────────────────────────┐
│                        Backend Layer                          │
│                                                               │
│  ┌────────────────┐       ┌──────────────────┐              │
│  ┌────────────────┐       ┌──────────────────────────┐       │
│  │  server.js     │       │  cloudflare/handler.js   │       │
│  │  (local dev)   │       │  (Cloudflare Workers)    │       │
│  └────────┬───────┘       └────────┬─────────┘              │
│           │                        │                         │
│           └────────┬───────────────┘                         │
│                    │                                         │
│                    │ imports                                 │
│                    ▼                                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │         services/telegram/telegram.service.js       │    │
│  │                                                      │    │
│  │  ┌────────────────────────────────────────────┐    │    │
│  │  │ class TelegramService                       │    │    │
│  │  │  - logUserMessage()                         │    │    │
│  │  │  - logAIResponse()                          │    │    │
│  │  │  - logEvent()                               │    │    │
│  │  │  - sendTelegramMessage()                    │    │    │
│  │  │  - splitMessage()                           │    │    │
│  │  │  - formatUserMessage()                      │    │    │
│  │  │  - formatAIResponse()                       │    │    │
│  │  │  - isEnabled()                              │    │    │
│  │  └────────────────────────────────────────────┘    │    │
│  │                                                      │    │
│  └───────────────┬──────────────────────────────────────┘    │
│                  │ uses                                      │
│                  ▼                                           │
│  ┌─────────────────────────────────────────────────────┐    │
│  │         services/telegram/telegram.types.js         │    │
│  │                                                      │    │
│  │  - MessageSender (USER, AI)                         │    │
│  │  - TelegramConfig (constants)                       │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │      services/telegram/conversation-id.js           │    │
│  │                                                      │    │
│  │  - generateConversationId()                         │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

## Configuration Flow

```
┌─────────────────┐
│   .env file     │
│                 │
│  TELEGRAM_      │
│  BOT_TOKEN      │
│                 │
│  TELEGRAM_      │
│  CHAT_ID        │
│                 │
│  TELEGRAM_      │
│  ENABLED        │
│                 │
│  TELEGRAM_      │
│  TIMEOUT_MS     │
└────────┬────────┘
         │
         │ loaded by backend
         ▼
┌─────────────────────────┐
│  process.env.TELEGRAM_* │
└────────┬────────────────┘
         │
         │ read by
         ▼
┌──────────────────────────┐
│  TelegramService         │
│  constructor()           │
│                          │
│  this.botToken = ...     │
│  this.chatId = ...       │
│  this.enabled = ...      │
│  this.timeout = ...      │
└──────────────────────────┘
```

## Security Boundaries

```
┌────────────────────────────────────────────────────────┐
│                   BROWSER (untrusted)                   │
│                                                         │
│  ❌ No TELEGRAM_BOT_TOKEN                              │
│  ❌ No TELEGRAM_CHAT_ID                                │
│  ❌ No Telegram API calls                              │
│  ✅ Only frontend chat UI                              │
│                                                         │
└─────────────────────────────────────────────────────────┘
                           │
                           │ HTTPS
                           │
┌──────────────────────────▼──────────────────────────────┐
│                BACKEND (trusted)                        │
│                                                         │
│  ✅ TELEGRAM_BOT_TOKEN in environment                  │
│  ✅ TELEGRAM_CHAT_ID in environment                    │
│  ✅ Makes Telegram API calls                           │
│  ✅ Controls what gets logged                          │
│  ❌ Never exposes credentials to response              │
│                                                         │
└─────────────────────────────────────────────────────────┘
                           │
                           │ HTTPS
                           │
┌──────────────────────────▼──────────────────────────────┐
│              Telegram API (external)                    │
│              api.telegram.org                           │
└─────────────────────────────────────────────────────────┘
```

## Performance Timeline

```
Time (ms)
│
0    │  User sends message
│    ▼
1    │  Backend receives request
│    ├─ Generate conversation ID (1ms)
│    ├─ Start Telegram logging (fire, 1ms)
│    └─ Continue to NVIDIA
│
~    │  [Telegram request happening in background]
│    │  (5-500ms depending on network)
│
50   │  NVIDIA API called
│    ▼
│    ⏳ Waiting for NVIDIA...
│
3000 │  NVIDIA response received
│    ▼
3001 │  Response sent to user ✅
│    │  
3002 │  Start AI response logging (fire, 1ms)
│    │
│    │  [Telegram request happening in background]
│    
END  │  Request complete

Total latency added: ~2-3ms (non-blocking operations only)
User perceives: 0ms (Telegram is invisible to user)
```

## Legend

- ✅ = Success / Allowed
- ❌ = Failure / Blocked
- ⏳ = Waiting / Blocking
- ⚡ = Fast / Non-blocking
- 📱 = Telegram
- 🔧 = Configuration
