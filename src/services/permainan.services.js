import { permainanRepository } from "../repositories/permainan.repositories.js";
import { AppError } from "../utils/errors.js";

export const permainanService = {
  async listPermainan(filters) {
    const rows = await permainanRepository.findAll(filters);
    return {
      permainan: rows.map((row) => ({
        id: row.id,
        judul: row.judul,
        jenis: row.jenis,
        kawasan: row.kawasan,
        jumlahSoal: row._count.soal,
      })),
    };
  },

  async listSoal(permainanId) {
    const permainan = await permainanRepository.findPermainanById(permainanId);
    if (!permainan) {
      throw new AppError(404, "PERMAINAN_NOT_FOUND", "Permainan tidak ditemukan.");
    }

    const soal = await permainanRepository.findSoalWithoutAnswer(permainan.id);
    return {
      permainan,
      soal: soal.map((s) => ({
        id: s.id,
        pertanyaan: s.pertanyaan,
        gambarUrl: s.gambarUrl,
        petunjuk: s.petunjuk,
        tipeSoal: s.tipeSoal,
        urutan: s.urutan,
        opsi: s.opsiJawaban.map((o) => ({
          id: o.id,
          teks: o.teks,
          petunjuk: o.petunjuk,
          kawasanId: o.kawasanId,
          kawasanSlug: o.kawasan?.slug ?? null,
        })),
      })),
    };
  },

  async cekJawabanTamu(soalId, opsiId) {
    const soal = await permainanRepository.findSoalWithOptions(soalId);
    if (!soal) {
      throw new AppError(404, "SOAL_NOT_FOUND", "Soal tidak ditemukan.");
    }

    const selected = soal.opsiJawaban.find((o) => o.id === opsiId);
    if (!selected) {
      throw new AppError(400, "INVALID_OPTION", "Opsi jawaban tidak sesuai dengan soal ini.");
    }

    const correctOption = soal.opsiJawaban.find((o) => o.benar);
    return {
      benar: selected.benar,
      kunciOpsiId: correctOption?.id ?? null,
      penjelasan: soal.penjelasan,
    };
  },
};
