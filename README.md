# Asset Management

Aplikasi web untuk mencatat dan memantau peminjaman aset kantor seperti laptop, proyektor, dan kendaraan operasional.

- **Live demo:** https://demo-asset.kayzu.my.id
- **Akun demo** (kata sandi semua akun: `password`). Di halaman login juga ada tombol masuk cepat.

| Role | Email |
|---|---|
| Admin | `admin@lebihbaik.test` |
| Manajer Aset | `manager@lebihbaik.test` |
| Karyawan | `karyawan@lebihbaik.test` |

## Fitur

- **Login** berbasis sesi (Laravel Sanctum) dengan batas percobaan login.
- **Manajemen aset (CRUD):** nama, kategori, kode, status (Tersedia / Dipinjam / Rusak), lokasi, dan deskripsi.
- **Peminjaman & pengembalian:** hanya aset berstatus Tersedia yang bisa dipilih. Saat dipinjam, status aset otomatis menjadi Dipinjam, dan saat dikembalikan berubah menjadi Tersedia atau Rusak sesuai kondisinya. Aset dikunci di database (row lock + unique constraint) sehingga tidak bisa dipinjam dua orang sekaligus.
- **Pencarian & filter** berdasarkan nama/kode, status, dan kategori, ditambah sorting dan penanda peminjaman yang lewat jatuh tempo.
- **Validasi input** di frontend (Zod) dan backend (Form Request) dengan pesan berbahasa Indonesia.
- **Dashboard:** ringkasan aset, peminjaman terbaru, dan jadwal pengembalian terdekat.
- **Label QR:** setiap aset punya QR yang membuka halaman detailnya. Label bisa dipratinjau dan dicetak di kertas A4.
- **Riwayat perubahan (audit log)** per aset.
- **Hak akses per role:** Admin, Manajer Aset, dan Karyawan, ditambah master data Kategori, Divisi, dan Pengguna.

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query & Table, React Hook Form + Zod |
| Backend | Laravel 13 (PHP 8.3+), Laravel Sanctum |
| Database | PostgreSQL |
| Infrastruktur | Docker (PHP-FPM + Nginx + Node) |

## Struktur

```
backend/    REST API Laravel (controller → service → repository)
frontend/   Aplikasi Next.js
docker/     Konfigurasi Nginx & entrypoint backend
.env        Satu file env yang dipakai bersama oleh backend dan frontend
```

## Menjalankan di Lokal

Kebutuhan: PHP 8.3+, Composer, Node.js 22+, dan PostgreSQL.

```bash
cp .env.example .env
```

Isi koneksi database (`DB_*`) di `.env`, lalu buat app key:

```bash
cd backend && composer install && php artisan key:generate
```

Jalankan migrasi dan data demo:

```bash
php artisan migrate --seed
```

Jalankan backend (terminal pertama):

```bash
php artisan serve --port=8080
```

Jalankan frontend (terminal kedua):

```bash
cd frontend && npm install && npm run dev
```

Buka http://localhost:3000.

Untuk menjalankan tes backend:

```bash
cd backend && php artisan test
```

## Menjalankan di Production (Docker)

1. Salin `.env.example` ke `.env`, lalu atur nilai berikut:
   - `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_KEY`
   - koneksi database (`DB_*`, gunakan `DOCKER_DB_HOST` bila database berjalan di host)
   - `RUN_MIGRATIONS=true`
   - `APP_URL`, `FRONTEND_URL`, `SANCTUM_STATEFUL_DOMAINS`, dan `NEXT_PUBLIC_API_URL` sesuai domain yang dipakai

   Kalau belum punya `APP_KEY`, buat lewat Docker lalu salin hasilnya ke `.env`:

   ```bash
   docker compose run --rm --no-deps --entrypoint php backend artisan key:generate --show
   ```

2. Build dan jalankan:

   ```bash
   docker compose up -d --build
   ```

3. Isi data demo (cukup sekali):

   ```bash
   docker compose exec backend php artisan db:seed --force
   ```

Secara default frontend berjalan di port `3000` dan API (Nginx) di port `8080`. Keduanya bisa diubah lewat `FRONTEND_PORT` dan `BACKEND_PORT`.

### Contoh: demo-asset.kayzu.my.id

Versi live di-deploy di **https://demo-asset.kayzu.my.id**. Domain cukup diarahkan ke frontend (port `3000`), karena frontend meneruskan `/api` dan `/sanctum` ke backend di jaringan Docker. Nilai `.env` yang disesuaikan:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://demo-asset.kayzu.my.id
FRONTEND_URL=https://demo-asset.kayzu.my.id
SANCTUM_STATEFUL_DOMAINS=demo-asset.kayzu.my.id
NEXT_PUBLIC_API_URL=https://demo-asset.kayzu.my.id/api
RUN_MIGRATIONS=true
```

`NEXT_PUBLIC_API_URL` dibaca saat build, jadi frontend perlu di-build ulang setiap kali nilainya berubah.
