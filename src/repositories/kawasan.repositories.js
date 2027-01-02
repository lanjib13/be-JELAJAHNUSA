import { prisma } from "../config/prisma.js";

export const kawasanRepository = {
  findAllKawasan() {
    return prisma.kawasan.findMany({
      orderBy: { urutan: "asc" },
      select: {
        id: true,
        nama: true,
        namaPendek: true,
        slug: true,
        deskripsi: true,
        jumlahProvinsi: true,
        warna: true,
        warnaHover: true,
        warnaSisi: true,
        badgeBg: true,
        lokasiPeta: true,
        keunikan: true,
        provinsi: true,
        budayaDetail: true,
        kulinerDetail: true,
        alamDetail: true,
        masyarakatDetail: true,
        gambarTab: true,
        urutan: true,
        _count: {
          select: {
            materi: {
              where: { terverifikasi: true, aktif: true },
            },
          },
        },
      },
    });
  },

  findAllKategori() {
    return prisma.kategori.findMany({
      orderBy: { urutan: "asc" },
      select: {
        id: true,
        nama: true,
        slug: true,
        deskripsi: true,
        tabKey: true,
        urutan: true,
      },
    });
  },

  findAllBadge() {
    return prisma.badge.findMany({
      orderBy: [{ urutan: "asc" }, { id: "asc" }],
      select: {
        id: true,
        kode: true,
        nama: true,
        deskripsi: true,
        syarat: true,
        syaratKawasan: true,
        syaratTantangan: true,
        warna: true,
        ikonUrl: true,
        urutan: true,
      },
    });
  },

  findKawasanBySlug(slug) {
    return prisma.kawasan.findUnique({
      where: { slug },
      select: {
        id: true,
        nama: true,
        namaPendek: true,
        slug: true,
        deskripsi: true,
        jumlahProvinsi: true,
        warna: true,
        warnaHover: true,
        warnaSisi: true,
        badgeBg: true,
        lokasiPeta: true,
        keunikan: true,
        provinsi: true,
        budayaDetail: true,
        kulinerDetail: true,
        alamDetail: true,
        masyarakatDetail: true,
        gambarTab: true,
        urutan: true,
      },
    });
  },

  findMateriByKawasan(kawasanId, kategoriFilter) {
    return prisma.materi.findMany({
      where: {
        kawasanId,
        terverifikasi: true,
        aktif: true,
        ...(kategoriFilter
          ? {
              kategori: {
                OR: [
                  { slug: { equals: kategoriFilter, mode: "insensitive" } },
                  { nama: { equals: kategoriFilter, mode: "insensitive" } },
                ],
              },
            }
          : {}),
      },
      orderBy: [{ kategori: { urutan: "asc" } }, { id: "asc" }],
      select: {
        id: true,
        judul: true,
        isi: true,
        gambarUrl: true,
        sumber: true,
        kategori: {
          select: {
            id: true,
            nama: true,
            slug: true,
            tabKey: true,
          },
        },
      },
    });
  },
};
