import { kawasanRepository } from "../repositories/kawasan.repositories.js";
import { AppError } from "../utils/errors.js";

export const kawasanService = {
  async listKawasan() {
    const [kawasanRows, kategori] = await Promise.all([
      kawasanRepository.findAllKawasan(),
      kawasanRepository.findAllKategori(),
    ]);

    const kawasan = kawasanRows.map((row) => ({
      id: row.id,
      nama: row.nama,
      slug: row.slug,
      deskripsi: row.deskripsi,
      jumlahProvinsi: row.jumlahProvinsi,
      urutan: row.urutan,
      jumlahMateri: row._count.materi,
    }));

    return {
      totalProvinsi: kawasan.reduce((acc, item) => acc + item.jumlahProvinsi, 0),
      kawasan,
      kategori,
    };
  },

  async listMateriByKawasanSlug(slug, kategoriFilter) {
    const kawasan = await kawasanRepository.findKawasanBySlug(slug);
    if (!kawasan) {
      throw new AppError(404, "KAWASAN_NOT_FOUND", `Kawasan '${slug}' tidak ditemukan.`);
    }

    const materi = await kawasanRepository.findMateriByKawasan(kawasan.id, kategoriFilter);

    return {
      kawasan,
      materi,
    };
  },
};
