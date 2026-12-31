import { prisma } from "../config/prisma.js";

export const guruRepository = {
  findKelasByGuru(guruId) {
    return prisma.kelas.findMany({
      where: { guruId, aktif: true },
      orderBy: [{ tingkat: "asc" }, { nama: "asc" }],
      select: {
        id: true,
        nama: true,
        tingkat: true,
        kodeKelas: true,
        createdAt: true,
        _count: {
          select: {
            siswa: {
              where: { aktif: true },
            },
          },
        },
      },
    });
  },

  findKelasByKode(kodeKelas) {
    return prisma.kelas.findUnique({
      where: { kodeKelas },
      select: { id: true },
    });
  },

  createKelas(guruId, nama, tingkat, kodeKelas) {
    return prisma.kelas.create({
      data: {
        guruId,
        nama,
        tingkat,
        kodeKelas,
        aktif: true,
      },
      select: {
        id: true,
        nama: true,
        tingkat: true,
        kodeKelas: true,
        createdAt: true,
      },
    });
  },

  findKelasById(kelasId) {
    return prisma.kelas.findFirst({
      where: { id: kelasId, aktif: true },
      select: {
        id: true,
        guruId: true,
        nama: true,
        tingkat: true,
        kodeKelas: true,
      },
    });
  },

  findSiswaByKelasWithStats(kelasId) {
    return prisma.siswa.findMany({
      where: { kelasId, aktif: true },
      orderBy: { namaPanggilan: "asc" },
      select: {
        id: true,
        namaPanggilan: true,
        izinOrtuPada: true,
        gagalLogin: true,
        terkunciSampai: true,
        createdAt: true,
        riwayatPoin: {
          select: { poin: true },
        },
        _count: {
          select: {
            kunjunganKawasan: true,
            badge: true,
            progresMateri: true,
          },
        },
      },
    });
  },

  findSiswaByKelasAndNama(kelasId, namaPanggilan) {
    return prisma.siswa.findUnique({
      where: {
        kelasId_namaPanggilan: {
          kelasId,
          namaPanggilan,
        },
      },
      select: {
        id: true,
        aktif: true,
      },
    });
  },

  createSiswa(data) {
    return prisma.siswa.create({
      data,
      select: {
        id: true,
        kelasId: true,
        namaPanggilan: true,
        izinOrtuPada: true,
        gagalLogin: true,
        terkunciSampai: true,
        createdAt: true,
      },
    });
  },

  findSiswaWithKelasById(siswaId) {
    return prisma.siswa.findFirst({
      where: { id: siswaId, aktif: true },
      select: {
        id: true,
        kelasId: true,
        namaPanggilan: true,
        izinOrtuPada: true,
        gagalLogin: true,
        terkunciSampai: true,
        kelas: {
          select: {
            id: true,
            guruId: true,
            nama: true,
            tingkat: true,
            kodeKelas: true,
            aktif: true,
          },
        },
      },
    });
  },

  updateSiswa(siswaId, data) {
    return prisma.siswa.update({
      where: { id: siswaId },
      data,
      select: {
        id: true,
        kelasId: true,
        namaPanggilan: true,
        izinOrtuPada: true,
        gagalLogin: true,
        terkunciSampai: true,
        updatedAt: true,
      },
    });
  },

  softDeleteSiswa(siswaId) {
    return prisma.siswa.update({
      where: { id: siswaId },
      data: { aktif: false },
      select: { id: true, aktif: true },
    });
  },
};
