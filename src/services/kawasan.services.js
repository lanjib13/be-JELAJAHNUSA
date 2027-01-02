import { kawasanRepository } from "../repositories/kawasan.repositories.js";
import { AppError } from "../utils/errors.js";

export const kawasanService = {
  async listKawasan() {
    const [kawasanRows, kategori, badge] = await Promise.all([
      kawasanRepository.findAllKawasan(),
      kawasanRepository.findAllKategori(),
      kawasanRepository.findAllBadge(),
    ]);

    const kawasan = kawasanRows.map((row) => ({
      id: row.id,
      nama: row.nama,
      namaPendek: row.namaPendek,
      slug: row.slug,
      deskripsi: row.deskripsi,
      jumlahProvinsi: row.jumlahProvinsi,
      warna: row.warna,
      warnaHover: row.warnaHover,
      warnaSisi: row.warnaSisi,
      badgeBg: row.badgeBg,
      lokasiPeta: row.lokasiPeta,
      keunikan: row.keunikan,
      provinsi: Array.isArray(row.provinsi) ? row.provinsi : [],
      budayaDetail: row.budayaDetail,
      kulinerDetail: row.kulinerDetail,
      alamDetail: row.alamDetail,
      masyarakatDetail: row.masyarakatDetail,
      gambarTab: row.gambarTab,
      urutan: row.urutan,
      jumlahMateri: row._count.materi,
    }));

    return {
      totalProvinsi: kawasan.reduce((acc, item) => acc + item.jumlahProvinsi, 0),
      kawasan,
      kategori,
      badge,
    };
  },

  async listMateriByKawasanSlug(slug, kategoriFilter) {
    const kawasan = await kawasanRepository.findKawasanBySlug(slug);
    if (!kawasan) {
      throw new AppError(404, "KAWASAN_NOT_FOUND", `Kawasan '${slug}' tidak ditemukan.`);
    }

    const materi = await kawasanRepository.findMateriByKawasan(kawasan.id, kategoriFilter);

    return {
      kawasan: {
        ...kawasan,
        provinsi: Array.isArray(kawasan.provinsi) ? kawasan.provinsi : [],
      },
      materi,
    };
  },
};
