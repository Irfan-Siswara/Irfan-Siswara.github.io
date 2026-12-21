# Manual Testing Telegram Integration

## Cara Test Telegram Logging

### 1. Pastikan Server Running
```bash
npm run dev
```

### 2. Buka Website
- Buka `http://localhost:5173`
- Buka AI Chatbot di website
- Kirim pesan test, contoh: "Halo, test Telegram logging"

### 3. Periksa Backend Console
Anda harus melihat:
```
[Telegram] Service initialized and ready to log conversations
```

Jika ada error, akan muncul:
```
[Telegram] Send failed: ...
[Telegram] Request timeout after 5000ms
```

### 4. Periksa Telegram Anda
- Buka Telegram app (mobile atau desktop)
- Periksa chat dengan bot Anda atau grup yang sudah dikonfigurasi
- Anda harus melihat 2 pesan:
  1. User message dengan emoji 🗣️
  2. AI response dengan emoji 🤖

## Troubleshooting

### Pesan Tidak Muncul di Telegram

**Check 1: Verifikasi konfigurasi**
```bash
# Pastikan .env berisi:
TELEGRAM_BOT_TOKEN=8571204005:AAEaVXYIMLrWVcpYrRHOBzTzyCwtHMeA_WA
TELEGRAM_CHAT_ID=6425838541
TELEGRAM_ENABLED=true
```

**Check 2: Test manual dengan curl/PowerShell**
```powershell
# Windows PowerShell
$token = "8571204005:AAEaVXYIMLrWVcpYrRHOBzTzyCwtHMeA_WA"
$chatId = "6425838541"
$text = "Test manual"

Invoke-RestMethod -Uri "https://api.telegram.org/bot$token/sendMessage" `
  -Method Post `
  -ContentType "application/json" `
  -Body (@{chat_id=$chatId; text=$text} | ConvertTo-Json)
```

```bash
# Linux/Mac
TOKEN="8571204005:AAEaVXYIMLrWVcpYrRHOBzTzyCwtHMeA_WA"
CHAT_ID="6425838541"
TEXT="Test manual"

curl -X POST "https://api.telegram.org/bot$TOKEN/sendMessage" \
  -H "Content-Type: application/json" \
  -d "{\"chat_id\":\"$CHAT_ID\",\"text\":\"$TEXT\"}"
```

Jika test manual berhasil tapi dari chatbot tidak, berarti:
- Backend tidak membaca `.env` dengan benar
- Server perlu di-restart

**Check 3: Restart Server**
```bash
# Stop server (Ctrl+C)
# Start lagi
npm run dev
```

**Check 4: Chat ID untuk Group vs Private**
- Private chat: ID positif (contoh: `6425838541`)
- Group chat: ID negatif (contoh: `-1001234567890`)

Jika bot ada di group tapi menggunakan positive ID, pesan tidak akan terkirim.

Cara mendapatkan Group Chat ID:
1. Add bot ke group
2. Kirim pesan di group
3. Visit: `https://api.telegram.org/bot<TOKEN>/getUpdates`
4. Cari `"chat":{"id":-100xxxxxxx`
5. Gunakan ID negatif tersebut

### Backend Console Error Messages

| Error | Penyebab | Solusi |
|-------|----------|--------|
| `Send failed: 401` | Invalid token | Periksa `TELEGRAM_BOT_TOKEN` |
| `Send failed: 400 Bad Request: chat not found` | Invalid chat ID | Periksa `TELEGRAM_CHAT_ID` |
| `Send failed: 400 Bad Request: bot was blocked by the user` | User memblokir bot | Unblock bot di Telegram |
| `Send failed: 403` | Bot tidak punya permission | Add bot sebagai admin di group |
| `Request timeout` | Network lambat | Increase `TELEGRAM_TIMEOUT_MS` |
| `Service is DISABLED` | TELEGRAM_ENABLED=false | Set ke `true` di `.env` |

## Expected Backend Console Output

Ketika chatbot digunakan, Anda harus melihat di console:

```
[Telegram] Service initialized and ready to log conversations
AI chatbot backend listening on http://127.0.0.1:8787
```

Jika ada error:
```
[Telegram] Send failed: 400 Bad Request: ...
```

Jika tidak ada output `[Telegram]` sama sekali, berarti:
- Service tidak ter-load
- `.env` tidak terbaca
- Server perlu restart

## Test Script

Gunakan test script bawaan:
```bash
npm run test:telegram
```

Output yang diharapkan:
```
✅ Telegram service is enabled
Test 1: Sending test user message...
  Message queued (check your Telegram group in a few seconds)
Test 2: Sending test AI response...
  Message queued (check your Telegram group in a few seconds)
...
```

Jika gagal:
```
❌ Telegram service is NOT enabled or not configured properly.
```

## Verification Checklist

- [ ] `.env` file exists dan berisi konfigurasi Telegram
- [ ] `TELEGRAM_ENABLED=true`
- [ ] Bot token valid (test dengan getMe API)
- [ ] Chat ID valid (test dengan sendMessage API)
- [ ] Server di-restart setelah edit `.env`
- [ ] Backend console menunjukkan "Service initialized and ready"
- [ ] Test manual sendMessage berhasil
- [ ] `npm run test:telegram` berhasil mengirim pesan
- [ ] Chatbot website mengirim pesan ke Telegram

## Success Indicators

✅ **Backend akan menampilkan:**
```
[Telegram] Service initialized and ready to log conversations
```

✅ **Telegram akan menerima pesan dengan format:**
```
🗣️ [USER MESSAGE]

📋 Conversation: chat-1703175000-abc123
🔢 Message #1
🕐 Time: 2024-12-21 20:30:00

💬 Message:
<user message content>
```

Dan:
```
🤖 [AI RESPONSE]

📋 Conversation: chat-1703175000-abc123
🔢 Message #1
🕐 Time: 2024-12-21 20:30:05
🔧 Model: nvidia/nemotron-3.5-super-vl-120b-a12b

💬 Response:
<AI response content>
```

## Still Not Working?

Jika sudah mengikuti semua langkah di atas dan masih tidak berfungsi:

1. **Periksa firewall/antivirus** - Mungkin memblokir koneksi ke api.telegram.org
2. **Periksa network** - Pastikan internet stabil
3. **Test dari device lain** - Pastikan bukan masalah device-specific
4. **Periksa Telegram server status** - Visit https://telegram.org/
5. **Regenerate bot token** - Create bot baru dengan @BotFather

## Contact

Jika masih ada masalah, check:
- Backend console logs
- `.env` file content (tanpa share token!)
- Network connectivity
- Telegram app updates
