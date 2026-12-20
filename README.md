# EaterSive — Versi WhatsApp (Tanpa Database)

Frontend EaterSive untuk halaman pelanggan saja. Tanpa backend, database, login,
maupun pembayaran online. Pesanan dikirim langsung ke WhatsApp admin, dan
riwayat pesanan disimpan di browser sebagai arsip lokal.

## Fitur

- Landing page: layanan, cara kerja, paket member, FAQ, dan testimoni.
- Katalog layanan statis dengan pencarian dan filter kategori.
- Keranjang dan ringkasan pesanan sebelum checkout.
- Form alamat dengan validasi alamat dan nomor telepon Indonesia (`+62`).
- Checkout yang membuat kode pesanan, menyimpan arsip lokal, lalu membuka
  WhatsApp dengan rincian pesanan yang sudah terformat.
- Halaman konfirmasi pesanan, lacak pesanan (timeline + tanya status via
  WhatsApp), dan form ulasan yang dikirim lewat WhatsApp.
- Nota pesanan siap cetak.
- Responsif untuk desktop dan mobile.

## Teknologi

- React 19 + TypeScript
- Vite 8
- React Router 7 (lazy load per halaman)
- CSS biasa per halaman
- ESLint

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Scripts

```bash
npm run dev        # dev server (port 5173)
npm run typecheck  # tsc -b
npm run lint       # ESLint
npm run build      # typecheck + build produksi ke dist/
npm run preview    # pratinjau hasil build (port 4173)
```

## Alur Pelanggan

1. `/` — landing page.
2. `/layanan` — pilih layanan (katalog statis di `src/data/services.ts`).
3. `/pembayaran` — isi alamat lalu klik **Booking Sekarang** → WhatsApp terbuka
   dengan rincian pesanan, lalu diarahkan ke `/konfirmasi-pesanan`.
4. `/konfirmasi-pesanan` — ringkasan pesanan, kirim ulang ke WhatsApp, bagikan
   tautan, lacak, dan cetak nota.
5. `/lacak-pesanan` — status pesanan dan tombol tanya status via WhatsApp; form
   ulasan juga dikirim lewat WhatsApp.
6. `/nota/:orderId` — nota yang bisa dicetak.

Riwayat pesanan dibaca dari `localStorage` dan hanya tersimpan di browser yang
dipakai saat memesan. Sumber kebenaran pesanan tetap chat WhatsApp.

## Konfigurasi

| Hal | Lokasi |
| --- | --- |
| Nomor WhatsApp admin (`6285730113687`) | `src/lib/whatsapp.ts` → `WHATSAPP_NUMBER` |
| Katalog layanan (nama, harga, estimasi, gambar) | `src/data/services.ts` → `SERVICE_SEEDS` |
| Konten landing (langkah, FAQ, testimoni) | `src/data/landingContent.ts` |
| Gambar layanan | `public/service-images/` |
| Kunci penyimpanan pesanan lokal | `eatersive-whatsapp-orders` (`src/lib/order-store.ts`) |
| Kunci penyimpanan alamat terakhir | `eatersive-checkout-address` (`src/lib/checkout.ts`) |

Nomor WhatsApp admin ada di `src/lib/whatsapp.ts`. Ubah di sana bila nomor berganti.

## Struktur Folder

```
src/
  components/      Komponen bersama (Brand, ImageCarousel, UserHeader)
  data/            Katalog layanan dan konten landing statis
  lib/             Logika checkout, penyimpanan pesanan, dan pesan WhatsApp
  pages/user/      Halaman pelanggan
  routes/          Daftar route aplikasi
  styles/          CSS per halaman
  types/           Tipe data UI
public/            Logo dan gambar layanan statis
docs/              Dokumentasi tambahan
```

## Hosting

Aplikasi ini murni statis. Hasil `npm run build` di folder `dist/` bisa
di-hosting di layanan hosting statis mana pun. Arahkan semua path ke
`index.html` (SPA fallback) agar route seperti `/layanan` dan `/nota/:orderId`
tetap berfungsi saat dibuka langsung.

## Dokumentasi

- [`docs/README.md`](./docs/README.md) — ringkasan arsitektur dan alur lengkap.
- [`docs/fitur-database-dan-alternatif.md`](./docs/fitur-database-dan-alternatif.md) —
  fitur yang dulu memakai database dan alternatifnya di versi ini.

## Catatan

- Tidak ada backend, database, autentikasi, atau API eksternal.
- Pesanan hanya tersimpan di browser (localStorage) sebagai arsip lokal.
- Manajemen layanan, status pesanan, ulasan, dan membership dilakukan manual
  oleh admin melalui WhatsApp.
