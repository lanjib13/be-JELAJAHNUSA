-- CreateEnum
CREATE TYPE "PeranPengguna" AS ENUM ('GURU', 'ADMIN');

-- CreateEnum
CREATE TYPE "JenisPermainan" AS ENUM ('TEBAK_RUMAH_ADAT', 'COCOKKAN_MAKANAN', 'TEMUKAN_PULAU', 'TEBAK_PAKAIAN_ADAT', 'KUIS_NUSANTARA');

-- CreateEnum
CREATE TYPE "JenisPoin" AS ENUM ('JAWABAN_BENAR', 'SELESAI_PERMAINAN', 'KUNJUNGAN_KAWASAN');

-- CreateTable
CREATE TABLE "pengguna" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "peran" "PeranPengguna" NOT NULL,
    "gagal_login" INTEGER NOT NULL DEFAULT 0,
    "terkunci_sampai" TIMESTAMP(3),
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" SERIAL NOT NULL,
    "guru_id" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "tingkat" INTEGER NOT NULL,
    "kode_kelas" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siswa" (
    "id" SERIAL NOT NULL,
    "kelas_id" INTEGER NOT NULL,
    "nama_panggilan" TEXT NOT NULL,
    "pin_hash" TEXT NOT NULL,
    "izin_ortu_pada" TIMESTAMP(3),
    "gagal_login" INTEGER NOT NULL DEFAULT 0,
    "terkunci_sampai" TIMESTAMP(3),
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kawasan" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "jumlah_provinsi" INTEGER NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kawasan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi" (
    "id" SERIAL NOT NULL,
    "kawasan_id" INTEGER NOT NULL,
    "kategori_id" INTEGER NOT NULL,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "gambar_url" TEXT,
    "sumber" TEXT NOT NULL,
    "terverifikasi" BOOLEAN NOT NULL DEFAULT false,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permainan" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "jenis" "JenisPermainan" NOT NULL,
    "kawasan_id" INTEGER,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permainan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soal" (
    "id" SERIAL NOT NULL,
    "permainan_id" INTEGER NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "gambar_url" TEXT,
    "penjelasan" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "soal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opsi_jawaban" (
    "id" SERIAL NOT NULL,
    "soal_id" INTEGER NOT NULL,
    "teks" TEXT NOT NULL,
    "kawasan_id" INTEGER,
    "benar" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "opsi_jawaban_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "percobaan" (
    "id" SERIAL NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "permainan_id" INTEGER NOT NULL,
    "skor" INTEGER NOT NULL DEFAULT 0,
    "mulai_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "selesai_pada" TIMESTAMP(3),

    CONSTRAINT "percobaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jawaban_siswa" (
    "id" SERIAL NOT NULL,
    "percobaan_id" INTEGER NOT NULL,
    "soal_id" INTEGER NOT NULL,
    "opsi_id" INTEGER NOT NULL,
    "dijawab_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jawaban_siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progres_materi" (
    "siswa_id" INTEGER NOT NULL,
    "materi_id" INTEGER NOT NULL,
    "dibaca_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "progres_materi_pkey" PRIMARY KEY ("siswa_id","materi_id")
);

-- CreateTable
CREATE TABLE "kunjungan_kawasan" (
    "siswa_id" INTEGER NOT NULL,
    "kawasan_id" INTEGER NOT NULL,
    "pertama_dikunjungi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kunjungan_kawasan_pkey" PRIMARY KEY ("siswa_id","kawasan_id")
);

-- CreateTable
CREATE TABLE "riwayat_poin" (
    "id" SERIAL NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "jenis" "JenisPoin" NOT NULL,
    "referensi_id" INTEGER NOT NULL,
    "poin" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "riwayat_poin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "badge" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "syarat" TEXT NOT NULL,
    "ikon_url" TEXT,

    CONSTRAINT "badge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siswa_badge" (
    "siswa_id" INTEGER NOT NULL,
    "badge_id" INTEGER NOT NULL,
    "diperoleh_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "siswa_badge_pkey" PRIMARY KEY ("siswa_id","badge_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_username_key" ON "pengguna"("username");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_kode_kelas_key" ON "kelas"("kode_kelas");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_kelas_id_nama_panggilan_key" ON "siswa"("kelas_id", "nama_panggilan");

-- CreateIndex
CREATE UNIQUE INDEX "kawasan_slug_key" ON "kawasan"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_key" ON "kategori"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_slug_key" ON "kategori"("slug");

-- CreateIndex
CREATE INDEX "materi_kawasan_id_kategori_id_idx" ON "materi"("kawasan_id", "kategori_id");

-- CreateIndex
CREATE INDEX "soal_permainan_id_idx" ON "soal"("permainan_id");

-- CreateIndex
CREATE INDEX "opsi_jawaban_soal_id_idx" ON "opsi_jawaban"("soal_id");

-- CreateIndex
CREATE INDEX "percobaan_siswa_id_permainan_id_idx" ON "percobaan"("siswa_id", "permainan_id");

-- CreateIndex
CREATE UNIQUE INDEX "jawaban_siswa_percobaan_id_soal_id_key" ON "jawaban_siswa"("percobaan_id", "soal_id");

-- CreateIndex
CREATE INDEX "riwayat_poin_siswa_id_idx" ON "riwayat_poin"("siswa_id");

-- CreateIndex
CREATE UNIQUE INDEX "riwayat_poin_siswa_id_jenis_referensi_id_key" ON "riwayat_poin"("siswa_id", "jenis", "referensi_id");

-- CreateIndex
CREATE UNIQUE INDEX "badge_kode_key" ON "badge"("kode");

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_guru_id_fkey" FOREIGN KEY ("guru_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_kawasan_id_fkey" FOREIGN KEY ("kawasan_id") REFERENCES "kawasan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_kategori_id_fkey" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permainan" ADD CONSTRAINT "permainan_kawasan_id_fkey" FOREIGN KEY ("kawasan_id") REFERENCES "kawasan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soal" ADD CONSTRAINT "soal_permainan_id_fkey" FOREIGN KEY ("permainan_id") REFERENCES "permainan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opsi_jawaban" ADD CONSTRAINT "opsi_jawaban_soal_id_fkey" FOREIGN KEY ("soal_id") REFERENCES "soal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opsi_jawaban" ADD CONSTRAINT "opsi_jawaban_kawasan_id_fkey" FOREIGN KEY ("kawasan_id") REFERENCES "kawasan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "percobaan" ADD CONSTRAINT "percobaan_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "percobaan" ADD CONSTRAINT "percobaan_permainan_id_fkey" FOREIGN KEY ("permainan_id") REFERENCES "permainan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jawaban_siswa" ADD CONSTRAINT "jawaban_siswa_percobaan_id_fkey" FOREIGN KEY ("percobaan_id") REFERENCES "percobaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jawaban_siswa" ADD CONSTRAINT "jawaban_siswa_soal_id_fkey" FOREIGN KEY ("soal_id") REFERENCES "soal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jawaban_siswa" ADD CONSTRAINT "jawaban_siswa_opsi_id_fkey" FOREIGN KEY ("opsi_id") REFERENCES "opsi_jawaban"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progres_materi" ADD CONSTRAINT "progres_materi_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progres_materi" ADD CONSTRAINT "progres_materi_materi_id_fkey" FOREIGN KEY ("materi_id") REFERENCES "materi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kunjungan_kawasan" ADD CONSTRAINT "kunjungan_kawasan_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kunjungan_kawasan" ADD CONSTRAINT "kunjungan_kawasan_kawasan_id_fkey" FOREIGN KEY ("kawasan_id") REFERENCES "kawasan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "riwayat_poin" ADD CONSTRAINT "riwayat_poin_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa_badge" ADD CONSTRAINT "siswa_badge_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa_badge" ADD CONSTRAINT "siswa_badge_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
