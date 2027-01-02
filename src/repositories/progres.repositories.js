import { prisma } from "../config/prisma.js";

export const progresRepository = {
  findPermainanAktifWithSoalCount(permainanId, db = prisma) {
    return db.permainan.findFirst({
      where: { id: permainanId, aktif: true },
      select: {
        id: true,
        judul: true,
        jenis: true,
        _count: {
          select: {
            soal: {
              where: { aktif: true },
            },
          },
        },
      },
    });
  },

  createPercobaan(siswaId, permainanId, db = prisma) {
    return db.percobaan.create({
      data: {
        siswaId,
        permainanId,
        skor: 0,
      },
      select: {
        id: true,
        permainanId: true,
        skor: true,
        mulaiPada: true,
        selesaiPada: true,
      },
    });
  },

  findPercobaanById(percobaanId, db = prisma) {
    return db.percobaan.findUnique({
      where: { id: percobaanId },
      select: {
        id: true,
        siswaId: true,
        permainanId: true,
        skor: true,
        mulaiPada: true,
        selesaiPada: true,
        permainan: {
          select: {
            id: true,
            judul: true,
            jenis: true,
          },
        },
      },
    });
  },

  findSoalWithOptionsForPermainan(soalId, permainanId, db = prisma) {
    return db.soal.findFirst({
      where: { id: soalId, permainanId, aktif: true },
      select: {
        id: true,
        penjelasan: true,
        opsiJawaban: {
          select: {
            id: true,
            benar: true,
          },
        },
      },
    });
  },

  findJawabanByPercobaanAndSoal(percobaanId, soalId, db = prisma) {
    return db.jawabanSiswa.findUnique({
      where: {
        percobaanId_soalId: {
          percobaanId,
          soalId,
        },
      },
      select: { id: true },
    });
  },

  createJawabanSiswa(percobaanId, soalId, opsiId, db = prisma) {
    return db.jawabanSiswa.create({
      data: {
        percobaanId,
        soalId,
        opsiId,
      },
      select: { id: true },
    });
  },

  countSoalAktif(permainanId, db = prisma) {
    return db.soal.count({
      where: { permainanId, aktif: true },
    });
  },

  findJawabanWithBenarByPercobaan(percobaanId, db = prisma) {
    return db.jawabanSiswa.findMany({
      where: { percobaanId },
      select: {
        soalId: true,
        opsi: {
          select: { benar: true },
        },
      },
    });
  },

  updatePercobaanSelesai(percobaanId, skor, selesaiPada, db = prisma) {
    return db.percobaan.update({
      where: { id: percobaanId },
      data: { skor, selesaiPada },
      select: {
        id: true,
        permainanId: true,
        skor: true,
        mulaiPada: true,
        selesaiPada: true,
      },
    });
  },

  awardPoinIdempotent(siswaId, jenis, referensiId, poin, db = prisma) {
    return db.riwayatPoin.createMany({
      data: [{ siswaId, jenis, referensiId, poin }],
      skipDuplicates: true,
    });
  },

  sumPoinSiswa(siswaId, db = prisma) {
    return db.riwayatPoin.aggregate({
      where: { siswaId },
      _sum: { poin: true },
    });
  },

  findBadgeByKode(kode, db = prisma) {
    return db.badge.findUnique({
      where: { kode },
      select: {
        id: true,
        kode: true,
        nama: true,
        deskripsi: true,
        syarat: true,
        ikonUrl: true,
      },
    });
  },

  awardBadgeIdempotent(siswaId, badgeId, db = prisma) {
    return db.siswaBadge.createMany({
      data: [{ siswaId, badgeId }],
      skipDuplicates: true,
    });
  },

  findKawasanById(kawasanId, db = prisma) {
    return db.kawasan.findUnique({
      where: { id: kawasanId },
      select: { id: true, nama: true, slug: true },
    });
  },

  countAllKawasan(db = prisma) {
    return db.kawasan.count();
  },

  createKunjunganIdempotent(siswaId, kawasanId, db = prisma) {
    return db.kunjunganKawasan.createMany({
      data: [{ siswaId, kawasanId }],
      skipDuplicates: true,
    });
  },

  countKunjunganSiswa(siswaId, db = prisma) {
    return db.kunjunganKawasan.count({
      where: { siswaId },
    });
  },

  findMateriTerverifikasiById(materiId, db = prisma) {
    return db.materi.findFirst({
      where: { id: materiId, terverifikasi: true, aktif: true },
      select: { id: true, judul: true },
    });
  },

  createProgresMateriIdempotent(siswaId, materiId, db = prisma) {
    return db.progresMateri.createMany({
      data: [{ siswaId, materiId }],
      skipDuplicates: true,
    });
  },

  findProgresSummary(siswaId) {
    return Promise.all([
      prisma.riwayatPoin.aggregate({
        where: { siswaId },
        _sum: { poin: true },
      }),
      prisma.siswaBadge.findMany({
        where: { siswaId },
        orderBy: { diperolehPada: "asc" },
        select: {
          diperolehPada: true,
          badge: {
            select: {
              id: true,
              kode: true,
              nama: true,
              deskripsi: true,
              syarat: true,
              ikonUrl: true,
            },
          },
        },
      }),
      prisma.kunjunganKawasan.findMany({
        where: { siswaId },
        orderBy: { pertamaDikunjungi: "asc" },
        select: {
          pertamaDikunjungi: true,
          kawasan: {
            select: {
              id: true,
              nama: true,
              slug: true,
              urutan: true,
            },
          },
        },
      }),
      prisma.kawasan.count(),
      prisma.progresMateri.findMany({
        where: { siswaId },
        orderBy: { dibacaPada: "desc" },
        select: {
          dibacaPada: true,
          materi: {
            select: {
              id: true,
              judul: true,
              kawasan: { select: { id: true, nama: true, slug: true } },
              kategori: { select: { id: true, nama: true, slug: true } },
            },
          },
        },
      }),
      prisma.percobaan.findMany({
        where: { siswaId },
        orderBy: { mulaiPada: "desc" },
        take: 20,
        select: {
          id: true,
          skor: true,
          mulaiPada: true,
          selesaiPada: true,
          permainan: {
            select: {
              id: true,
              judul: true,
              jenis: true,
              kawasan: {
                select: {
                  id: true,
                  slug: true,
                },
              },
            },
          },
        },
      }),
      prisma.percobaan.findMany({
        where: {
          siswaId,
          selesaiPada: { not: null },
          permainan: {
            jenis: "TANTANGAN_KAWASAN",
            kawasanId: { not: null },
          },
        },
        select: {
          permainan: {
            select: {
              kawasan: { select: { slug: true } },
            },
          },
        },
      }),
    ]);
  },
};
