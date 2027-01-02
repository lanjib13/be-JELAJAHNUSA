import { JenisPermainan, JenisPoin } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { progresRepository } from "../repositories/progres.repositories.js";
import { AppError } from "../utils/errors.js";

const POIN_JAWABAN_BENAR = 10;
const POIN_BONUS_SELESAI = 20;
const POIN_KUNJUNGAN_KAWASAN = 5;
const TX_OPTIONS = { timeout: 20000, maxWait: 10000 };

export const progresService = {
  async mulaiPercobaan(siswaId, permainanId) {
    const permainan = await progresRepository.findPermainanAktifWithSoalCount(permainanId);
    if (!permainan) {
      throw new AppError(404, "PERMAINAN_NOT_FOUND", "Permainan tidak ditemukan.");
    }
    if (permainan._count.soal === 0) {
      throw new AppError(400, "PERMAINAN_EMPTY", "Permainan ini belum memiliki soal aktif.");
    }

    const percobaan = await progresRepository.createPercobaan(siswaId, permainan.id);
    return {
      percobaan: {
        ...percobaan,
        jumlahSoal: permainan._count.soal,
      },
    };
  },

  async kirimJawaban(siswaId, percobaanId, { soalId, opsiId }) {
    return prisma.$transaction(async (tx) => {
      const percobaan = await progresRepository.findPercobaanById(percobaanId, tx);
      if (!percobaan) {
        throw new AppError(404, "PERCOBAAN_NOT_FOUND", "Percobaan tidak ditemukan.");
      }
      if (percobaan.siswaId !== siswaId) {
        throw new AppError(403, "FORBIDDEN", "Kamu tidak memiliki akses ke percobaan ini.");
      }
      if (percobaan.selesaiPada) {
        throw new AppError(
          409,
          "PERCOBAAN_SUDAH_SELESAI",
          "Percobaan ini sudah selesai dan tidak bisa menerima jawaban lagi."
        );
      }

      const soal = await progresRepository.findSoalWithOptionsForPermainan(
        soalId,
        percobaan.permainanId,
        tx
      );
      if (!soal) {
        throw new AppError(404, "SOAL_NOT_FOUND", "Soal tidak ditemukan pada permainan ini.");
      }

      const selected = soal.opsiJawaban.find((o) => o.id === opsiId);
      if (!selected) {
        throw new AppError(400, "INVALID_OPTION", "Opsi jawaban tidak sesuai dengan soal ini.");
      }

      const sudahDijawab = await progresRepository.findJawabanByPercobaanAndSoal(
        percobaanId,
        soalId,
        tx
      );
      if (sudahDijawab) {
        throw new AppError(
          409,
          "SOAL_SUDAH_DIJAWAB",
          "Soal ini sudah kamu jawab pada percobaan ini."
        );
      }

      await progresRepository.createJawabanSiswa(percobaanId, soalId, opsiId, tx);

      let poinDiperoleh = 0;
      if (selected.benar) {
        const result = await progresRepository.awardPoinIdempotent(
          siswaId,
          JenisPoin.JAWABAN_BENAR,
          soal.id,
          POIN_JAWABAN_BENAR,
          tx
        );
        poinDiperoleh = result.count === 1 ? POIN_JAWABAN_BENAR : 0;
      }

      const correctOption = soal.opsiJawaban.find((o) => o.benar);
      return {
        benar: selected.benar,
        kunciOpsiId: correctOption?.id ?? null,
        penjelasan: soal.penjelasan,
        poinDiperoleh,
      };
    }, TX_OPTIONS);
  },

  async selesaiPercobaan(siswaId, percobaanId) {
    return prisma.$transaction(async (tx) => {
      const percobaan = await progresRepository.findPercobaanById(percobaanId, tx);
      if (!percobaan) {
        throw new AppError(404, "PERCOBAAN_NOT_FOUND", "Percobaan tidak ditemukan.");
      }
      if (percobaan.siswaId !== siswaId) {
        throw new AppError(403, "FORBIDDEN", "Kamu tidak memiliki akses ke percobaan ini.");
      }

      const [totalSoal, jawabanList] = await Promise.all([
        progresRepository.countSoalAktif(percobaan.permainanId, tx),
        progresRepository.findJawabanWithBenarByPercobaan(percobaanId, tx),
      ]);

      const jumlahDijawab = jawabanList.length;
      const jumlahBenar = jawabanList.filter((j) => j.opsi.benar).length;
      const skor = totalSoal > 0 ? Math.round((jumlahBenar / totalSoal) * 100) : 0;

      if (percobaan.selesaiPada) {
        const totalPoinAgg = await progresRepository.sumPoinSiswa(siswaId, tx);
        return {
          percobaan: {
            id: percobaan.id,
            permainanId: percobaan.permainanId,
            skor: percobaan.skor,
            mulaiPada: percobaan.mulaiPada,
            selesaiPada: percobaan.selesaiPada,
            jumlahSoal: totalSoal,
            jumlahDijawab,
            jumlahBenar,
          },
          bonusPoin: 0,
          totalPoin: totalPoinAgg._sum.poin ?? 0,
          badgeBaru: [],
          sudahSelesaiSebelumnya: true,
        };
      }

      if (totalSoal > 0 && jumlahDijawab < totalSoal) {
        const sisa = totalSoal - jumlahDijawab;
        throw new AppError(
          400,
          "SOAL_BELUM_LENGKAP",
          `Masih ada ${sisa} soal yang belum dijawab. Jawab semua soal dulu ya!`
        );
      }

      const updated = await progresRepository.updatePercobaanSelesai(
        percobaanId,
        skor,
        new Date(),
        tx
      );

      let bonusPoin = 0;
      if (totalSoal > 0 && jumlahDijawab >= totalSoal) {
        const bonusResult = await progresRepository.awardPoinIdempotent(
          siswaId,
          JenisPoin.SELESAI_PERMAINAN,
          percobaan.permainanId,
          POIN_BONUS_SELESAI,
          tx
        );
        bonusPoin = bonusResult.count === 1 ? POIN_BONUS_SELESAI : 0;
      }

      const badgeBaru = [];
      if (
        percobaan.permainan.jenis === JenisPermainan.KUIS_NUSANTARA &&
        totalSoal > 0 &&
        jumlahBenar === totalSoal
      ) {
        const juaraBadge = await progresRepository.findBadgeByKode("juara_kuis", tx);
        if (juaraBadge) {
          const badgeResult = await progresRepository.awardBadgeIdempotent(
            siswaId,
            juaraBadge.id,
            tx
          );
          if (badgeResult.count === 1) {
            badgeBaru.push(juaraBadge);
          }
        }
      }

      const totalPoinAgg = await progresRepository.sumPoinSiswa(siswaId, tx);

      return {
        percobaan: {
          ...updated,
          jumlahSoal: totalSoal,
          jumlahDijawab,
          jumlahBenar,
        },
        bonusPoin,
        totalPoin: totalPoinAgg._sum.poin ?? 0,
        badgeBaru,
        sudahSelesaiSebelumnya: false,
      };
    }, TX_OPTIONS);
  },

  async catatKunjunganKawasan(siswaId, kawasanId) {
    return prisma.$transaction(async (tx) => {
      const kawasan = await progresRepository.findKawasanById(kawasanId, tx);
      if (!kawasan) {
        throw new AppError(404, "KAWASAN_NOT_FOUND", "Kawasan tidak ditemukan.");
      }

      const kunjunganResult = await progresRepository.createKunjunganIdempotent(
        siswaId,
        kawasanId,
        tx
      );
      const kunjunganBaru = kunjunganResult.count === 1;

      const poinResult = await progresRepository.awardPoinIdempotent(
        siswaId,
        JenisPoin.KUNJUNGAN_KAWASAN,
        kawasanId,
        POIN_KUNJUNGAN_KAWASAN,
        tx
      );
      const poinDiperoleh = poinResult.count === 1 ? POIN_KUNJUNGAN_KAWASAN : 0;

      const [jumlahKunjungan, totalKawasan] = await Promise.all([
        progresRepository.countKunjunganSiswa(siswaId, tx),
        progresRepository.countAllKawasan(tx),
      ]);

      const badgeBaru = [];
      if (totalKawasan > 0 && jumlahKunjungan >= totalKawasan) {
        const penjelajahBadge = await progresRepository.findBadgeByKode(
          "penjelajah_nusantara",
          tx
        );
        if (penjelajahBadge) {
          const badgeResult = await progresRepository.awardBadgeIdempotent(
            siswaId,
            penjelajahBadge.id,
            tx
          );
          if (badgeResult.count === 1) {
            badgeBaru.push(penjelajahBadge);
          }
        }
      }

      return {
        kawasanId,
        kunjunganBaru,
        poinDiperoleh,
        jumlahKunjungan,
        totalKawasan,
        badgeBaru,
      };
    }, TX_OPTIONS);
  },

  async catatMateriDibaca(siswaId, materiId) {
    const materi = await progresRepository.findMateriTerverifikasiById(materiId);
    if (!materi) {
      throw new AppError(404, "MATERI_NOT_FOUND", "Materi tidak ditemukan.");
    }

    const result = await progresRepository.createProgresMateriIdempotent(siswaId, materiId);
    return {
      materiId,
      baruDibaca: result.count === 1,
    };
  },

  async getProgresSiswa(siswaId) {
    const [
      poinAgg,
      badgeRows,
      kunjunganRows,
      totalKawasan,
      materiRows,
      riwayatPercobaan,
      tantanganRows,
    ] = await progresRepository.findProgresSummary(siswaId);

    const tantanganKawasanSelesai = Array.from(
      new Set(tantanganRows.map((row) => row.permainan?.kawasan?.slug).filter(Boolean))
    );

    return {
      totalPoin: poinAgg._sum.poin ?? 0,
      badge: badgeRows.map((row) => ({
        ...row.badge,
        diperolehPada: row.diperolehPada,
      })),
      kunjunganKawasan: kunjunganRows.map((row) => ({
        ...row.kawasan,
        pertamaDikunjungi: row.pertamaDikunjungi,
      })),
      jumlahKunjungan: kunjunganRows.length,
      totalKawasan,
      materiDibaca: materiRows.map((row) => ({
        ...row.materi,
        dibacaPada: row.dibacaPada,
      })),
      jumlahMateriDibaca: materiRows.length,
      riwayatPercobaan,
      tantanganKawasanSelesai,
    };
  },
};
