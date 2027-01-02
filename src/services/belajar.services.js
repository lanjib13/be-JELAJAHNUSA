import { TipeKontenBelajar } from "@prisma/client";
import { belajarRepository } from "../repositories/belajar.repositories.js";

export const belajarService = {
  async getBelajarData() {
    const [kontenRows, kuisRow] = await Promise.all([
      belajarRepository.findAllKonten(),
      belajarRepository.findLatihanPermainan(),
    ]);

    const simbolPeta = kontenRows
      .filter((item) => item.tipe === TipeKontenBelajar.SIMBOL_PETA)
      .map((item) => ({
        id: item.id,
        kode: item.kode,
        name: item.judul,
        category: item.subjudul ?? "",
        meaning: item.deskripsi,
        color: item.metadata?.color ?? "bg-[#FF6E42]",
        example: item.metadata?.example ?? "",
        mapMarker: item.metadata?.mapMarker ?? null,
        urutan: item.urutan,
      }));

    const arahKompas = kontenRows
      .filter((item) => item.tipe === TipeKontenBelajar.ARAH_KOMPAS)
      .map((item) => ({
        id: item.id,
        kode: item.kode,
        short: item.subjudul ?? "",
        name: item.judul,
        angle: Number(item.metadata?.angle ?? 0),
        tip: item.deskripsi,
        urutan: item.urutan,
      }));

    const keberagaman = kontenRows
      .filter((item) => item.tipe === TipeKontenBelajar.KEBERAGAMAN)
      .map((item) => ({
        id: item.id,
        kode: item.kode,
        badge: item.subjudul ?? "",
        title: item.judul,
        description: item.deskripsi,
        image: item.gambarUrl,
        alt: item.metadata?.alt ?? item.judul,
        examples: Array.isArray(item.metadata?.examples) ? item.metadata.examples : [],
        pillBg: item.metadata?.pillBg ?? "bg-[#FFE0D6] border-white",
        badgeBg: item.metadata?.badgeBg ?? "bg-[#FFF0EB] text-[#C84B0E]",
        urutan: item.urutan,
      }));

    return {
      simbolPeta,
      arahKompas,
      keberagaman,
      kuis: kuisRow
        ? {
            permainanId: kuisRow.id,
            judul: kuisRow.judul,
            jumlahSoal: kuisRow._count.soal,
          }
        : null,
    };
  },
};
