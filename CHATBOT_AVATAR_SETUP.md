# Setup AI Chatbot Avatar

## Langkah 1: Simpan Foto Avatar

Simpan foto AI chatbot yang telah diberikan ke lokasi berikut:

```
d:\CODING\irfan-siswara.github.io\public\images\ai-chatbot-avatar.jpg
```

**Catatan:**
- Nama file harus **exactly**: `ai-chatbot-avatar.jpg`
- Format yang didukung: `.jpg`, `.jpeg`, atau `.png`
- Jika menggunakan `.png`, update path di `AIChatbot.vue` menjadi `ai-chatbot-avatar.png`

## Langkah 2: Verifikasi File

Pastikan foto sudah tersimpan dengan benar:

```bash
# PowerShell
Test-Path "d:\CODING\irfan-siswara.github.io\public\images\ai-chatbot-avatar.jpg"
# Should return: True
```

## Langkah 3: Test di Browser

```bash
npm run dev
```

Buka browser dan klik tombol chatbot di kanan bawah. Avatar foto seharusnya muncul di header chatbot menggantikan icon sparkles.

## File yang Telah Dimodifikasi

✅ `src/vue/components/chatbot/AIChatbot.vue`
- Mengganti `<i class="fa-solid fa-sparkles"/>` dengan `<img src="/images/pictures/chatbot.jpeg" />`
- Menambahkan styling `overflow: hidden` dan `object-fit: cover` pada `.chat-avatar`
- Menambahkan styling untuk `img` element

## Struktur Avatar Sekarang

```html
<span class="chat-avatar">
    <img src="/images/pictures/chatbot.jpeg" alt="AI Assistant Avatar" />
</span>
```

## Styling Avatar

```scss
.chat-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;           // Membuat bulat
    overflow: hidden;             // Memotong bagian luar circle
    background: rgba(255, 255, 255, 0.14);
}

.chat-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;            // Foto akan cover penuh tanpa distorsi
}
```

## Customization (Opsional)

### Mengubah Ukuran Avatar

Edit di `AIChatbot.vue`:

```scss
.chat-avatar {
    width: 42px;    // Ubah ukuran (default: 38px)
    height: 42px;
}
```

### Menambah Border pada Avatar

```scss
.chat-avatar {
    border: 2px solid rgba(255, 255, 255, 0.3);
}
```

### Menggunakan Format PNG dengan Transparansi

Jika foto menggunakan background transparan (PNG):

```scss
.chat-avatar {
    background: transparent;  // Atau warna lain sesuai tema
}
```

## Troubleshooting

### Avatar Tidak Muncul?

1. **Cek path file:**
   ```bash
   Get-ChildItem "d:\CODING\irfan-siswara.github.io\public\images"
   ```
   Pastikan `ai-chatbot-avatar.jpg` ada di list

2. **Cek konsol browser:**
   - Buka DevTools (F12)
   - Lihat tab Console untuk error 404
   - Jika ada error, cek path di kode

3. **Clear cache dan rebuild:**
   ```bash
   npm run build
   npm run dev
   ```

### Foto Terpotong atau Terdistorsi?

Gunakan `object-fit` yang berbeda:

```scss
.chat-avatar img {
    object-fit: contain;  // Foto muat penuh tanpa crop
    // atau
    object-fit: scale-down;  // Foto diperkecil jika terlalu besar
}
```

### Foto Terlalu Gelap/Terang?

Tambahkan filter CSS:

```scss
.chat-avatar img {
    filter: brightness(1.1);  // Lebih terang
    // atau
    filter: brightness(0.9);   // Lebih gelap
}
```

## Result

Setelah setup selesai, header chatbot akan menampilkan:

```
┌─────────────────────────────────┐
│  🖼️  Asisten AI                 │
│      ● Online                    │
└─────────────────────────────────┘
```

Di mana 🖼️ adalah foto avatar yang professional dan sesuai dengan theme minimalist portfolio.

---

**Status:** ✅ Code Ready  
**Action Required:** Simpan foto ke `public/images/pictures/chatbot.jpeg`
