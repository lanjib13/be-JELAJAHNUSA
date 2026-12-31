import { PeranPengguna } from "@prisma/client";
import { prisma } from "../config/prisma.js";

const TX_OPTIONS = { timeout: 20000, maxWait: 10000 };

export const adminRepository = {
  // === GURU ===
  findAllGuru() {
    return prisma.pengguna.findMany({
      where: { peran: PeranPengguna.GURU },
      orderBy: { id: "asc" },
      select: {
        id: true,
        nama: true,
        username: true,
        peran: true,
        aktif: true,
        gagalLogin: true,
        terkunciSampai: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            kelas: { where: { aktif: true } },
          },
        },
      },
    });
  },

  findPenggunaByUsername(username) {
    return prisma.pengguna.findUnique({
      where: { username },
      select: { id: true },
    });
  },

  findGuruById(id) {
    return prisma.pengguna.findFirst({
      where: { id, peran: PeranPengguna.GURU },
      select: { id: true, nama: true, username: true, aktif: true },
    });
  },

  createGuru(data) {
    return prisma.pengguna.create({
      data: {
        ...data,
        peran: PeranPengguna.GURU,
        aktif: true,
      },
      select: {
        id: true,
        nama: true,
        username: true,
        peran: true,
        aktif: true,
        createdAt: true,
      },
    });
  },

  updateGuru(id, data) {
    return prisma.pengguna.update({
      where: { id },
      data,
      select: {
        id: true,
        nama: true,
        username: true,
        peran: true,
        aktif: true,
        gagalLogin: true,
        terkunciSampai: true,
        updatedAt: true,
      },
    });
  },

  // === REFERENSI ===
  findKawasanById(id) {
    return prisma.kawasan.findUnique({ where: { id }, select: { id: true } });
  },

  findKategoriById(id) {
    return prisma.kategori.findUnique({ where: { id }, select: { id: true } });
  },

  // === MATERI ===
  findAllMateri(filters) {
    return prisma.materi.findMany({
      where: {
        ...(filters.kawasanId !== undefined ? { kawasanId: filters.kawasanId } : {}),
        ...(filters.kategoriId !== undefined ? { kategoriId: filters.kategoriId } : {}),
        ...(filters.terverifikasi !== undefined
          ? { terverifikasi: filters.terverifikasi }
          : {}),
      },
      orderBy: [{ kawasanId: "asc" }, { kategoriId: "asc" }, { id: "asc" }],
      select: {
        id: true,
        judul: true,
        isi: true,
        gambarUrl: true,
        sumber: true,
        terverifikasi: true,
        aktif: true,
        createdAt: true,
        updatedAt: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        kategori: { select: { id: true, nama: true, slug: true } },
      },
    });
  },

  findMateriById(id) {
    return prisma.materi.findUnique({ where: { id }, select: { id: true } });
  },

  createMateri(data) {
    return prisma.materi.create({
      data: { ...data, aktif: true },
      select: {
        id: true,
        judul: true,
        isi: true,
        gambarUrl: true,
        sumber: true,
        terverifikasi: true,
        aktif: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        kategori: { select: { id: true, nama: true, slug: true } },
        createdAt: true,
      },
    });
  },

  updateMateri(id, data) {
    return prisma.materi.update({
      where: { id },
      data,
      select: {
        id: true,
        judul: true,
        isi: true,
        gambarUrl: true,
        sumber: true,
        terverifikasi: true,
        aktif: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        kategori: { select: { id: true, nama: true, slug: true } },
        updatedAt: true,
      },
    });
  },

  // === PERMAINAN ===
  findAllPermainan(filters) {
    return prisma.permainan.findMany({
      where: {
        ...(filters.jenis !== undefined ? { jenis: filters.jenis } : {}),
        ...(filters.kawasanId !== undefined ? { kawasanId: filters.kawasanId } : {}),
      },
      orderBy: { id: "asc" },
      select: {
        id: true,
        judul: true,
        jenis: true,
        kawasanId: true,
        aktif: true,
        createdAt: true,
        updatedAt: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        _count: {
          select: {
            soal: { where: { aktif: true } },
          },
        },
      },
    });
  },

  findPermainanById(id) {
    return prisma.permainan.findUnique({ where: { id }, select: { id: true } });
  },

  createPermainan(data) {
    return prisma.permainan.create({
      data: { ...data, aktif: true },
      select: {
        id: true,
        judul: true,
        jenis: true,
        kawasanId: true,
        aktif: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        createdAt: true,
      },
    });
  },

  updatePermainan(id, data) {
    return prisma.permainan.update({
      where: { id },
      data,
      select: {
        id: true,
        judul: true,
        jenis: true,
        kawasanId: true,
        aktif: true,
        kawasan: { select: { id: true, nama: true, slug: true } },
        updatedAt: true,
      },
    });
  },

  // === SOAL ===
  findAllSoal(filters) {
    return prisma.soal.findMany({
      where: {
        ...(filters.permainanId !== undefined ? { permainanId: filters.permainanId } : {}),
      },
      orderBy: [{ permainanId: "asc" }, { urutan: "asc" }, { id: "asc" }],
      select: {
        id: true,
        permainanId: true,
        pertanyaan: true,
        gambarUrl: true,
        penjelasan: true,
        urutan: true,
        aktif: true,
        createdAt: true,
        updatedAt: true,
        permainan: { select: { id: true, judul: true, jenis: true } },
        opsiJawaban: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            teks: true,
            kawasanId: true,
            benar: true,
          },
        },
      },
    });
  },

  findSoalById(id) {
    return prisma.soal.findUnique({ where: { id }, select: { id: true } });
  },

  createSoal(data, opsi) {
    return prisma.soal.create({
      data: {
        ...data,
        aktif: true,
        opsiJawaban: {
          create: opsi.map((o) => ({
            teks: o.teks,
            benar: o.benar,
            kawasanId: o.kawasanId ?? null,
          })),
        },
      },
      select: {
        id: true,
        permainanId: true,
        pertanyaan: true,
        gambarUrl: true,
        penjelasan: true,
        urutan: true,
        aktif: true,
        opsiJawaban: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            teks: true,
            kawasanId: true,
            benar: true,
          },
        },
        createdAt: true,
      },
    });
  },

  updateSoal(id, data, opsi) {
    if (!opsi) {
      return prisma.soal.update({
        where: { id },
        data,
        select: {
          id: true,
          permainanId: true,
          pertanyaan: true,
          gambarUrl: true,
          penjelasan: true,
          urutan: true,
          aktif: true,
          opsiJawaban: {
            orderBy: { id: "asc" },
            select: {
              id: true,
              teks: true,
              kawasanId: true,
              benar: true,
            },
          },
          updatedAt: true,
        },
      });
    }

    return prisma.$transaction(async (tx) => {
      await tx.opsiJawaban.deleteMany({ where: { soalId: id } });
      return tx.soal.update({
        where: { id },
        data: {
          ...data,
          opsiJawaban: {
            create: opsi.map((o) => ({
              teks: o.teks,
              benar: o.benar,
              kawasanId: o.kawasanId ?? null,
            })),
          },
        },
        select: {
          id: true,
          permainanId: true,
          pertanyaan: true,
          gambarUrl: true,
          penjelasan: true,
          urutan: true,
          aktif: true,
          opsiJawaban: {
            orderBy: { id: "asc" },
            select: {
              id: true,
              teks: true,
              kawasanId: true,
              benar: true,
            },
          },
          updatedAt: true,
        },
      });
    }, TX_OPTIONS);
  },
};
