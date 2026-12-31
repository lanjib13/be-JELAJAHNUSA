import { prisma } from "../config/prisma.js";

export const authRepository = {
  findPenggunaByUsername(username) {
    return prisma.pengguna.findUnique({
      where: { username },
    });
  },

  findPenggunaById(id) {
    return prisma.pengguna.findUnique({
      where: { id },
      select: {
        id: true,
        nama: true,
        username: true,
        peran: true,
        aktif: true,
      },
    });
  },

  incrementPenggunaGagal(id, gagalLogin, terkunciSampai) {
    return prisma.pengguna.update({
      where: { id },
      data: { gagalLogin, terkunciSampai },
    });
  },

  resetPenggunaGagal(id) {
    return prisma.pengguna.update({
      where: { id },
      data: { gagalLogin: 0, terkunciSampai: null },
    });
  },

  findKelasByKode(kodeKelas) {
    return prisma.kelas.findUnique({
      where: { kodeKelas },
    });
  },

  findSiswaByKelasAndNama(kelasId, namaPanggilan) {
    return prisma.siswa.findFirst({
      where: {
        kelasId,
        namaPanggilan: {
          equals: namaPanggilan,
          mode: "insensitive",
        },
      },
      include: {
        kelas: {
          select: {
            id: true,
            nama: true,
            tingkat: true,
            kodeKelas: true,
            aktif: true,
          },
        },
      },
    });
  },

  findSiswaById(id) {
    return prisma.siswa.findUnique({
      where: { id },
      select: {
        id: true,
        namaPanggilan: true,
        izinOrtuPada: true,
        aktif: true,
        kelas: {
          select: {
            id: true,
            nama: true,
            tingkat: true,
            kodeKelas: true,
          },
        },
      },
    });
  },

  incrementSiswaGagal(id, gagalLogin, terkunciSampai) {
    return prisma.siswa.update({
      where: { id },
      data: { gagalLogin, terkunciSampai },
    });
  },

  resetSiswaGagal(id) {
    return prisma.siswa.update({
      where: { id },
      data: { gagalLogin: 0, terkunciSampai: null },
    });
  },
};
