# Dokumentasi EaterSive — Versi Web Tanpa Database

Folder ini berisi dokumentasi khusus untuk aplikasi web `eatersive-whatsapp/`, yaitu
versi frontend EaterSive yang **tidak memakai database, backend, login, maupun
pembayaran online**. Semua pesanan dikirim langsung ke WhatsApp admin.

## Isi dokumentasi

| Dokumen | Isi |
| --- | --- |
| [fitur-database-dan-alternatif.md](./fitur-database-dan-alternatif.md) | Daftar semua fitur yang sebelumnya memakai database, tabel/model asalnya, dan alternatif yang dipakai di versi web ini |

## Ringkasan arsitektur

```
Browser (React + Vite)
  ├─ Katalog layanan statis       → src/data/services.ts
  ├─ Alamat & pesanan lokal       → localStorage
  ├─ Kirim pesanan / ulasan / tanya status → WhatsApp (wa.me)
  └─ Gambar layanan               → public/service-images/
```

Tidak ada request jaringan ke API mana pun. Satu-satunya tautan keluar adalah
`https://wa.me/<nomor>` yang dibuka di tab baru saat pelanggan memesan, bertanya,
atau mengirim ulasan.

### Lokasi konfigurasi penting

| Hal | Lokasi |
| --- | --- |
| Nomor WhatsApp admin (`6285730113687`) | `src/lib/whatsapp.ts` → `WHATSAPP_NUMBER` |
| Katalog layanan (nama, harga, estimasi, gambar) | `src/data/services.ts` → `SERVICE_SEEDS` |
| Kunci penyimpanan pesanan lokal | `eatersive-whatsapp-orders` (`src/lib/order-store.ts`) |
| Kunci penyimpanan alamat terakhir | `eatersive-checkout-address` (`src/lib/checkout.ts`) |

## Alur pelanggan

1. **Landing** (`/`) — informasi layanan, langkah pengerjaan, FAQ, testimoni statis.
2. **Pilih Layanan** (`/layanan`) — pilih layanan dari katalog statis lalu lanjut isi data.
3. **Pembayaran** (`/pembayaran`) — isi alamat, penerima, nomor telepon, catatan;
   klik **Booking Sekarang** lalu konfirmasi. Aplikasi menyimpan pesanan di
   `localStorage`, membuka WhatsApp berisi rincian pesanan yang sudah terformat,
   lalu mengarahkan ke halaman konfirmasi.
4. **Konfirmasi** (`/konfirmasi-pesanan`) — ringkasan pesanan, tombol kirim ulang ke
   WhatsApp, salin/bagikan tautan, tautan lacak dan cetak nota.
5. **Lacak Pesanan** (`/lacak-pesanan`) — timeline satu langkah + tombol tanya status
   via WhatsApp; form ulasan mengirim ulasan lewat WhatsApp.
6. **Nota** (`/nota/:orderId`) — nota siap cetak.

## Catatan penting

- Riwayat pesanan **hanya ada di browser yang dipakai saat memesan**. Jika pelanggan
  berganti perangkat, memakai mode incognito, atau membersihkan data browser, riwayat
  lokal akan hilang. Karena itu sumber kebenaran pesanan adalah chat WhatsApp.
- Manajemen layanan, status pesanan, ulasan, dan membership dilakukan manual oleh
  admin melalui WhatsApp, bukan lewat dashboard.
- Aplikasi ini murni statis: bisa di-hosting di layanan hosting statis mana pun
  dengan fallback SPA ke `index.html`.
