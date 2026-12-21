# 🔄 Cara Restart Server untuk Mengaktifkan Telegram Logging

## Masalah
Telegram logging sudah ter-implement dengan benar, tapi server yang sedang berjalan masih menggunakan code lama sebelum Telegram integration ditambahkan.

## Solusi: Restart Server

### Langkah 1: Stop Server yang Sedang Berjalan

1. **Cari terminal/command prompt** tempat Anda menjalankan `npm run dev`
2. **Tekan `Ctrl + C`** untuk menghentikan server
3. Tunggu sampai server benar-benar berhenti (biasanya 1-2 detik)

### Langkah 2: Start Server Lagi

```bash
npm run dev
```

### Langkah 3: Verifikasi Telegram Service Aktif

Setelah server start, Anda harus melihat di console:

```
[Telegram] Service initialized and ready to log conversations
AI chatbot backend listening on http://127.0.0.1:8787
```

**Jika Anda melihat baris `[Telegram] Service initialized...`** berarti Telegram logging sudah aktif! ✅

**Jika TIDAK melihat baris tersebut** berarti ada masalah.

### Langkah 4: Test Chatbot

1. Buka website: `http://localhost:5173`
2. Buka AI Chatbot
3. Kirim pesan test: "Halo, test Telegram logging"
4. Tunggu response dari AI
5. **Check Telegram Anda** - harus ada 2 pesan baru:
   - 🗣️ User message
   - 🤖 AI response

## Troubleshooting

### Tidak Melihat Log `[Telegram] Service initialized...`

**Kemungkinan 1: .env tidak terbaca**
- Pastikan file `.env` ada di root folder project
- Pastikan `TELEGRAM_ENABLED=true` (bukan "True" atau "TRUE")
- Restart server lagi

**Kemungkinan 2: Import error**
- Check apakah ada error di console saat server start
- Pastikan folder `services/telegram/` ada
- Pastikan semua file ada: `telegram.service.js`, `telegram.types.js`, `conversation-id.js`

### Melihat Error `[Telegram] Send failed: ...`

Ini artinya service aktif tapi pengiriman gagal:

| Error | Solusi |
|-------|--------|
| `Send failed: 401` | TELEGRAM_BOT_TOKEN salah, cek di .env |
| `Send failed: 400 chat not found` | TELEGRAM_CHAT_ID salah, cek di .env |
| `Send failed: 403` | Bot tidak punya permission, add sebagai admin |
| `Request timeout` | Network lambat, increase TELEGRAM_TIMEOUT_MS |

### Pesan Masih Tidak Muncul di Telegram

**Test manual untuk memverifikasi bot berfungsi:**

```bash
node test-backend-telegram.js
```

Jika test script berhasil mengirim pesan, tapi dari website tidak:
- Backend server belum di-restart dengan benar
- Multiple instance server berjalan (kill semua, start ulang)

**Check process Node.js yang berjalan:**

Windows PowerShell:
```powershell
Get-Process -Name "node" | Select-Object Id, StartTime
```

Jika ada multiple node process, kill semua:
```powershell
Stop-Process -Name "node" -Force
```

Lalu start server lagi:
```bash
npm run dev
```

## Verification Checklist

Setelah restart, verifikasi:

- [ ] Server start tanpa error
- [ ] Console menunjukkan `[Telegram] Service initialized...`
- [ ] Website chatbot berfungsi normal
- [ ] Kirim test message di chatbot
- [ ] 2 pesan muncul di Telegram (user + AI)
- [ ] No error `[Telegram] Send failed...` di console

## Expected Console Output

**Saat server start:**
```
[Telegram] Service initialized and ready to log conversations
AI chatbot backend listening on http://127.0.0.1:8787
```

**Saat user kirim pesan di chatbot:**
Tidak ada output khusus (silent success)

**Jika ada error:**
```
[Telegram] Send failed: 400 Bad Request: ...
[Server] Telegram user message logging error: ...
```

## Still Not Working?

Jika sudah restart berkali-kali tapi masih tidak berfungsi:

1. **Kill semua Node.js process:**
   ```powershell
   Stop-Process -Name "node" -Force
   ```

2. **Clear node_modules cache (optional):**
   ```bash
   npm run dev
   ```
   (Tidak perlu npm install lagi, karena tidak ada dependency baru)

3. **Verifikasi file exists:**
   ```powershell
   Test-Path "services/telegram/telegram.service.js"
   Test-Path "services/telegram/telegram.types.js"
   Test-Path "services/telegram/conversation-id.js"
   ```
   Semua harus return `True`

4. **Run test script:**
   ```bash
   node test-backend-telegram.js
   ```
   Jika ini berhasil, berarti service OK, tinggal restart server

5. **Check .env location:**
   File `.env` HARUS di root folder project, sejajar dengan `server.js`, `package.json`

## Success Indicators

✅ **Backend console:**
```
[Telegram] Service initialized and ready to log conversations
```

✅ **Telegram app:**
Menerima pesan dengan format lengkap (conversation ID, timestamp, emoji)

✅ **No errors:**
Tidak ada `[Telegram] Send failed...` di console

## Quick Test Command

```bash
# Stop server (Ctrl+C di terminal npm run dev)
# Start server
npm run dev

# Di terminal lain, test langsung
node test-backend-telegram.js
```

Jika test script berhasil kirim ke Telegram tapi dari website tidak, **server belum di-restart dengan benar**.

---

**TL;DR: Tekan Ctrl+C di terminal npm run dev, lalu jalankan `npm run dev` lagi. Lihat console ada `[Telegram] Service initialized...` atau tidak.**
