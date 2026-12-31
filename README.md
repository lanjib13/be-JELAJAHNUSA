# JELAJAHNUSA Backend API

Backend REST API untuk **JELAJAHNUSA** (website edukasi IPAS SD kelas 1–4) menggunakan **Node.js, Express 5, JavaScript (ESM), Zod, Prisma ORM, Supabase PostgreSQL, Argon2, dan JWT cookie `httpOnly`**.

## Prasyarat

- Node.js >= 20 (diuji di v24)
- `pnpm` >= 9
- Project **Supabase** (PostgreSQL)

## Setup Lokal (Supabase PostgreSQL)

1. Salin file environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependency:
   ```bash
   pnpm install
   ```
3. Ambil connection string dari **Supabase Dashboard**:
   - Buka project Supabase → klik **Connect** → tab **ORMs** → pilih **Prisma**.
   - Isi `DATABASE_URL` dengan **Transaction Pooler** (port `6543`, wajib ada `?pgbouncer=true&sslmode=require`) untuk query runtime aplikasi.
   - Isi `DIRECT_URL` dengan **Session Pooler / Direct Connection** (port `5432`, dengan `?sslmode=require`) untuk migrasi Prisma.
   - Ganti `[YOUR-PASSWORD]` dengan password database project Supabase kamu (URL-encode bila ada karakter khusus seperti `@`, `#`, `?`, `/`).
   - Opsional (untuk Supabase Storage/SDK): buka **Project Settings** → **API**, lalu isi `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`. **Penting:** `SUPABASE_SERVICE_ROLE_KEY` hanya boleh dipakai di backend dan tidak boleh diekspos ke frontend.
4. Generate Prisma client, terapkan migrasi ke Supabase, dan isi data awal:
   ```bash
   pnpm db:generate
   pnpm db:deploy
   pnpm db:seed
   ```
   *(Gunakan `pnpm db:migrate` saat membuat perubahan skema baru di development.)*
5. Jalankan pengujian otomatis (opsional setelah DB siap):
   ```bash
   pnpm test
   ```
6. Jalankan server development:
   ```bash
   pnpm dev
   ```
   Server berjalan di `http://localhost:3000`.

## Perintah Penting

| Perintah | Fungsi |
| --- | --- |
| `pnpm dev` | Menjalankan server development (`node --watch src/main.js`) |
| `pnpm start` | Menjalankan server (`node src/main.js`) |
| `pnpm test` | Menjalankan pengujian otomatis (Vitest + Supertest) |
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:migrate` | Membuat & menjalankan migrasi baru (development) |
| `pnpm db:deploy` | Menerapkan migrasi yang sudah ada ke database (Supabase / CI / prod) |
| `pnpm db:seed` | Menjalankan seeder data awal (idempoten) |

## Akun Awal (Seeder)

Username, password, kode kelas, dan PIN akun awal dikonfigurasi melalui variabel `SEED_*` di file `.env` (jangan pernah commit `.env` ke Git). Lihat daftar variabel pada [.env.example](.env.example):

- **Wajib:** `SEED_ADMIN_NAMA`, `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD`
- **Opsional (akun demo dev):** `SEED_GURU_NAMA`, `SEED_GURU_USERNAME`, `SEED_GURU_PASSWORD`, `SEED_KELAS_NAMA`, `SEED_KELAS_TINGKAT`, `SEED_KELAS_KODE`, `SEED_SISWA_NAMA`, `SEED_SISWA_PIN`

## Kontrak API

Dokumentasi lengkap format request, response, autentikasi cookie, dan kode galat untuk koordinasi frontend & backend tersedia di [docs/api-contract.md](../docs/api-contract.md).

## Endpoint API

Semua endpoint berawalan `/api`. Format error: `{ "error": { "code", "message" } }`.

| Method & Endpoint | Fungsi | Akses |
| --- | --- | --- |
| `GET /api/health` | Status server & koneksi database | Publik |
| `POST /api/auth/login` | Login guru/admin | Publik |
| `POST /api/auth/siswa/login` | Login siswa (kode kelas, nama panggilan, PIN 6 digit) | Publik |
| `POST /api/auth/logout` | Logout & hapus cookie sesi | Login |
| `GET /api/auth/me` | Profil sesi aktif | Login |
| `GET /api/kawasan` | Daftar 7 kawasan (total 38 provinsi) + daftar kategori | Publik |
| `GET /api/kawasan/:slug/materi?kategori=` | Daftar materi terverifikasi per kawasan | Publik |
| `GET /api/permainan` | Daftar permainan aktif (filter `?jenis=`, `?kawasanId=`) | Publik |
| `GET /api/permainan/:id/soal` | Daftar soal & opsi jawaban **tanpa kunci jawaban** | Publik |
| `POST /api/soal/:id/cek` | Cek jawaban tamu tanpa menyimpan progres | Publik |
| `POST /api/permainan/:id/percobaan` | Mulai percobaan permainan baru | Siswa |
| `POST /api/percobaan/:id/jawaban` | Kirim satu jawaban (balas benar/salah, kunci, penjelasan, poin) | Siswa pemilik |
| `POST /api/percobaan/:id/selesai` | Selesaikan percobaan (skor, bonus 20 poin idempoten, badge) | Siswa pemilik |
| `PUT /api/me/kunjungan/:kawasanId` | Catat kunjungan kawasan (+5 poin sekali, badge Penjelajah Nusantara) | Siswa |
| `PUT /api/me/materi/:materiId` | Catat materi sudah dibaca | Siswa |
| `GET /api/me/progres` | Total poin, badge, kunjungan, materi dibaca, riwayat percobaan | Siswa |
| `GET, POST /api/guru/kelas` | Daftar & buat kelas baru (auto `kodeKelas` unik) | Guru |
| `GET, POST /api/guru/kelas/:id/siswa` | Daftar & tambah siswa di kelas milik guru | Guru pemilik |
| `PATCH, DELETE /api/guru/siswa/:id` | Ubah nama/izin ortu, reset PIN, buka kunci, atau nonaktifkan siswa | Guru pemilik |
| `GET /api/guru/siswa/:id/progres` | Lihat progres lengkap siswa | Guru pemilik |
| `GET, POST /api/admin/guru` · `PATCH, DELETE /api/admin/guru/:id` | Kelola akun guru | Admin |
| `GET, POST /api/admin/materi` · `PATCH, DELETE /api/admin/materi/:id` | Kelola materi (filter `?kawasanId=`, `?kategoriId=`, `?terverifikasi=`) | Admin |
| `GET, POST /api/admin/permainan` · `PATCH, DELETE /api/admin/permainan/:id` | Kelola permainan (filter `?jenis=`, `?kawasanId=`) | Admin |
| `GET, POST /api/admin/soal` · `PATCH, DELETE /api/admin/soal/:id` | Kelola soal & opsi jawaban (filter `?permainanId=`) | Admin |
