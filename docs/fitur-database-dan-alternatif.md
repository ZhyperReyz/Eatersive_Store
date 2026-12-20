# Fitur yang Memakai Database & Alternatifnya

Dokumen ini memetakan fitur-fitur aplikasi EaterSive asli (Laravel + MySQL, folder
`backend/`) yang bergantung pada database, lalu menjelaskan **alternatif apa yang
dipakai di versi web tanpa database** (`eatersive-whatsapp/`).

## Ringkasan cepat

| # | Fitur asli | Penyimpanan asli | Alternatif di versi web | Status |
| --- | --- | --- | --- | --- |
| 1 | Akun pelanggan (register, login, profil) | Tabel `users`, token Sanctum | Dihapus; pelanggan cukup isi nama, telepon, alamat saat checkout | Tidak diganti (tidak diperlukan) |
| 2 | Katalog layanan | Tabel `daftar_layanans` | File statis `src/data/services.ts` | Ada |
| 3 | Pesanan / booking | Tabel `pesanans` | Pesan WhatsApp terformat + arsip `localStorage` | Ada |
| 4 | Status pesanan & riwayatnya | Tabel `pesanans.status`, `pesanan_status_histories` | Status dikonfirmasi admin via WhatsApp; timeline lokal satu langkah | Ada (manual) |
| 5 | Foto sepatu pelanggan | Tabel `pesanan_fotos` + storage | Dihapus; sepatu diserahkan saat dijemput kurir | Tidak diganti |
| 6 | Pembayaran online (Midtrans/QRIS) | Tabel `pembayarans` | Pembayaran dikonfirmasi admin via WhatsApp | Ada (manual) |
| 7 | Ulasan & rating | Tabel `riviews` | Form ulasan di halaman lacak → dikirim ke WhatsApp | Ada |
| 8 | Testimoni di landing | Tabel `riviews` (yang dipublikasikan) | `LANDING_TESTIMONIALS` statis di `src/data/landingContent.ts` (saat ini kosong) | Ada |
| 9 | Paket membership | Tabel `membership_plans` | Section informasi + tombol tanya membership via WhatsApp | Ada (manual) |
| 10 | Membership aktif pelanggan & diskon | Tabel `user_memberships`, kolom diskon di `pesanans` | Dihapus; diskon diatur admin saat konfirmasi via WhatsApp | Tidak diganti |
| 11 | Dashboard owner (kelola layanan, pesanan, ulasan, member) | Semua tabel di atas | Tidak ada; pengelolaan manual lewat WhatsApp | Sengaja dihapus |
| 12 | Captcha | Tabel `captcha_challenges` | Dihapus | Tidak diperlukan |
| 13 | Upload file/gambar | Storage + `PublicFileController` | Gambar layanan statis di `public/service-images/` | Ada (statis) |

## Penjelasan per fitur

### 1. Akun pelanggan (register / login / profil)

- **Asli:** `Authcontroller` + tabel `users` + token Sanctum. Halaman
  `/login`, `/register`, dan header menampilkan nama/menu akun.
- **Versi web:** Tidak ada akun sama sekali. Nama penerima, nomor telepon, dan
  alamat dikumpulkan di form checkout. Alamat terakhir disimpan di
  `localStorage` (`eatersive-checkout-address`) agar tidak perlu diketik ulang.
- **Efeknya:** Tidak ada data pribadi yang dikirim ke server; semuanya ada di
  perangkat pelanggan dan di chat WhatsApp.

### 2. Katalog layanan

- **Asli:** Diambil dari API `GET /api/v1/layanan`, datanya di tabel
  `daftar_layanans` (nama, deskripsi, harga, kategori, estimasi, foto, aktif).
- **Versi web:** Array statis `SERVICE_SEEDS` di `src/data/services.ts`
  (5 layanan contoh: Basic Cleaning, Hard Cleaning, Suede/Nubuck, Hat/Cap,
  Flat & Kid Shoes). Setiap layanan memakai gambar di
  `public/service-images/`.
- **Cara mengubah:** edit `SERVICE_SEEDS` lalu rebuild. Untuk menambah/mengganti
  gambar, taruh file di `public/service-images/`.

### 3. Pesanan / booking

- **Asli:** `POST /api/v1/orders` menyimpan ke tabel `pesanans` (kode pesanan,
  nama, telepon, alamat, catatan, status, jumlah, subtotal, diskon, total),
  lalu halaman lacak dan riwayat membaca dari API.
- **Versi web:** Saat pelanggan menekan **Booking Sekarang** dan mengonfirmasi:
  1. Pesanan dibuat dengan ID format `ORD-YYMMDD-XXXX`.
  2. Pesanan disimpan ke `localStorage` (`eatersive-whatsapp-orders`) sebagai
     arsip lokal.
  3. WhatsApp terbuka (`wa.me/6285730113687`) dengan pesan yang sudah berisi
     kode pesanan, tanggal, data penerima, alamat, daftar layanan, jumlah, dan
     total.
  4. Pelanggan diarahkan ke halaman konfirmasi.
- **Kode:** `src/lib/order-store.ts`, `src/lib/whatsapp.ts`,
  `src/pages/user/PembayaranPage.tsx`.
- **Batasan:** arsip lokal tidak sinkron antarponsel/komputer dan bisa hilang
  jika data browser dibersihkan. Pesanan resmi tetap yang ada di chat WhatsApp.

### 4. Status pesanan & riwayatnya

- **Asli:** Owner mengubah status lewat `PATCH /api/v1/orders/{id}/status`;
  setiap perubahan dicatat di `pesanan_status_histories` dan ditampilkan
  sebagai timeline.
- **Versi web:** Tidak ada pembaruan status otomatis. Halaman lacak menampilkan
  status awal "Menunggu Konfirmasi" dan tombol **Tanya Status via WhatsApp**
  yang mengirim pesan berisi kode pesanan. Admin membalas lewat chat.

### 5. Foto sepatu pelanggan

- **Asli:** Pelanggan mengunggah foto sebelum checkout; file disimpan di
  storage dan referensinya di `pesanan_fotos`.
- **Versi web:** Fitur upload dihapus. Pelanggan bisa mengirim foto sepatu
  lewat chat WhatsApp jika diperlukan, dan sepatu diserahkan saat penjemputan.

### 6. Pembayaran online (Midtrans / QRIS)

- **Asli:** `PembayaranController` membuat transaksi Midtrans Snap, menyimpan
  `snap_token`, `transaction_id`, status pembayaran, dsb. di tabel `pembayarans`.
- **Versi web:** Tidak ada integrasi pembayaran. Halaman checkout menjelaskan
  bahwa pembayaran dikonfirmasi admin melalui WhatsApp. Nota mencantumkan
  "Metode: Konfirmasi via WhatsApp".
- **Kode:** `src/pages/user/PembayaranPage.tsx`, `src/pages/user/NotaPage.tsx`.

### 7. Ulasan & rating

- **Asli:** `POST /api/v1/reviews` (wajib login) menyimpan ke `riviews`, lalu
  owner memoderasi status publikasinya.
- **Versi web:** Form bintang 1–5 dan teks ulasan di halaman `/lacak-pesanan`
  (bagian bawah). Saat dikirim, aplikasi membuka WhatsApp dengan pesan ulasan
  yang menyebutkan kode pesanan. Tidak ada penyimpanan ulasan di aplikasi.
- **Kode:** `buildReviewMessage` di `src/lib/whatsapp.ts`,
  `src/pages/user/LacakPesananPage.tsx`.

### 8. Testimoni di landing page

- **Asli:** Diambil dari `GET /api/v1/reviews` (ulasan yang sudah
  dipublikasikan).
- **Versi web:** Memakai konstanta `LANDING_TESTIMONIALS` di
  `src/data/landingContent.ts`. Saat ini kosong sehingga landing menampilkan
  keadaan kosong. Isi manual jika ingin menampilkan testimoni, atau minta
  pelanggan mengirim ulasan lewat WhatsApp.

### 9. Paket membership

- **Asli:** Paket disimpan di `membership_plans` dan dikelola owner lewat
  dashboard; landing menampilkan daftar paket dari API.
- **Versi web:** Landing menampilkan ajakan menghubungi admin lewat WhatsApp
  untuk informasi paket dan diskon terbaru.

### 10. Membership aktif & diskon otomatis

- **Asli:** Tabel `user_memberships` menyimpan masa aktif dan diskon; checkout
  menghitung diskon otomatis dan menyimpannya di `pesanans.diskon`.
- **Versi web:** Tidak ada diskon otomatis. Jika pelanggan adalah member,
  admin menghitung dan mengonfirmasi total akhir saat membalas di WhatsApp.

### 11. Dashboard owner

- **Asli:** Halaman owner untuk melihat dashboard, mengelola layanan (CRUD +
  upload foto + soft delete), memproses pesanan dan pembayaran, memoderasi
  ulasan, serta mengatur member dan paket membership. Semua butuh login role
  admin.
- **Versi web:** Sengaja dihapus seluruhnya. Semua pengelolaan dilakukan manual
  di luar aplikasi (chat WhatsApp, edit file statis untuk katalog).

### 12. Captcha

- **Asli:** Challenge captcha disimpan di `captcha_challenges` untuk
  melindungi form register/login.
- **Versi web:** Tidak ada form login/register, jadi captcha tidak diperlukan.

### 13. Upload file & penyajian gambar

- **Asli:** Upload foto layanan/pesanan ke storage dan disajikan lewat
  `/api/v1/files/{path}`.
- **Versi web:** Semua gambar layanan adalah file statis di
  `public/service-images/` (basic, hard, suede-nubuck, hat-cap, flat-kids) dan
  logo di `public/eatersive-logo.png`.

## Jika nanti ingin data kembali tersimpan di server

Versi ini sengaja tanpa backend. Kalau suatu saat butuh pesanan yang bisa
diakses lintas perangkat atau dashboard sederhana, ada dua jalur umum:

1. **Tetap tanpa database:** andalkan WhatsApp Business (katalog, pesan
   otomatis, label) untuk pencatatan pesanan dan status.
2. **Tambahkan penyimpanan eksternal:** lembar kerja online (mis. Google
   Sheets lewat Apps Script) atau backend kecil/managed database. Itu di luar
   cakupan versi ini dan tidak diimplementasikan di folder web ini.

Apa pun pilihannya, alur saat ini (checkout → WhatsApp) bisa dipertahankan
sebagai jalur utama.
