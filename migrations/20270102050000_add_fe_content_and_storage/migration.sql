-- CreateEnum
CREATE TYPE "TipeKontenBelajar" AS ENUM ('SIMBOL_PETA', 'ARAH_KOMPAS', 'KEBERAGAMAN');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "JenisPermainan" ADD VALUE 'TANTANGAN_KAWASAN';
ALTER TYPE "JenisPermainan" ADD VALUE 'LATIHAN_BELAJAR';
ALTER TYPE "JenisPermainan" ADD VALUE 'KUIS_PANDO';

-- AlterTable
ALTER TABLE "badge" ADD COLUMN     "syarat_kawasan" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "syarat_tantangan" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "urutan" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "warna" TEXT;

-- AlterTable
ALTER TABLE "kategori" ADD COLUMN     "deskripsi" TEXT,
ADD COLUMN     "tab_key" TEXT;

-- AlterTable
ALTER TABLE "kawasan" ADD COLUMN     "alam_detail" JSONB,
ADD COLUMN     "badge_bg" TEXT,
ADD COLUMN     "budaya_detail" JSONB,
ADD COLUMN     "gambar_tab" JSONB,
ADD COLUMN     "keunikan" TEXT,
ADD COLUMN     "kuliner_detail" JSONB,
ADD COLUMN     "lokasi_peta" TEXT,
ADD COLUMN     "masyarakat_detail" JSONB,
ADD COLUMN     "nama_pendek" TEXT,
ADD COLUMN     "provinsi" JSONB,
ADD COLUMN     "warna" TEXT,
ADD COLUMN     "warna_hover" TEXT,
ADD COLUMN     "warna_sisi" TEXT;

-- AlterTable
ALTER TABLE "opsi_jawaban" ADD COLUMN     "petunjuk" TEXT;

-- AlterTable
ALTER TABLE "soal" ADD COLUMN     "petunjuk" TEXT,
ADD COLUMN     "tipe_soal" TEXT;

-- CreateTable
CREATE TABLE "konten_belajar" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "tipe" "TipeKontenBelajar" NOT NULL,
    "judul" TEXT NOT NULL,
    "subjudul" TEXT,
    "deskripsi" TEXT NOT NULL,
    "gambar_url" TEXT,
    "metadata" JSONB,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "konten_belajar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "konten_belajar_kode_key" ON "konten_belajar"("kode");

-- CreateIndex
CREATE INDEX "konten_belajar_tipe_urutan_idx" ON "konten_belajar"("tipe", "urutan");

