import { adminRepository } from "../repositories/admin.repositories.js";
import { AppError } from "../utils/errors.js";
import { hashSecret } from "../utils/hash.js";

export const adminService = {
  // === GURU ===
  async listGuru() {
    const rows = await adminRepository.findAllGuru();
    return {
      guru: rows.map((row) => ({
        id: row.id,
        nama: row.nama,
        username: row.username,
        peran: row.peran,
        aktif: row.aktif,
        terkunci: Boolean(row.terkunciSampai && row.terkunciSampai.getTime() > Date.now()),
        terkunciSampai: row.terkunciSampai,
        jumlahKelas: row._count.kelas,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })),
    };
  },

  async createGuru(input) {
    const exists = await adminRepository.findPenggunaByUsername(input.username);
    if (exists) {
      throw new AppError(409, "USERNAME_EXISTS", `Username '${input.username}' sudah digunakan.`);
    }
    const passwordHash = await hashSecret(input.password);
    const guru = await adminRepository.createGuru({
      nama: input.nama,
      username: input.username,
      passwordHash,
    });
    return { guru };
  },

  async updateGuru(id, input) {
    const existing = await adminRepository.findGuruById(id);
    if (!existing) {
      throw new AppError(404, "GURU_NOT_FOUND", "Akun guru tidak ditemukan.");
    }

    const data = {};
    if (input.nama !== undefined) data.nama = input.nama;
    if (input.aktif !== undefined) data.aktif = input.aktif;
    if (input.password !== undefined) {
      data.passwordHash = await hashSecret(input.password);
      data.gagalLogin = 0;
      data.terkunciSampai = null;
    }
    if (input.bukaKunci) {
      data.gagalLogin = 0;
      data.terkunciSampai = null;
    }

    const guru = await adminRepository.updateGuru(id, data);
    return { guru };
  },

  async deleteGuru(id) {
    const existing = await adminRepository.findGuruById(id);
    if (!existing) {
      throw new AppError(404, "GURU_NOT_FOUND", "Akun guru tidak ditemukan.");
    }
    await adminRepository.updateGuru(id, { aktif: false });
    return { message: "Akun guru berhasil dinonaktifkan." };
  },

  // === MATERI ===
  async listMateri(filters) {
    const materi = await adminRepository.findAllMateri(filters);
    return { materi };
  },

  async createMateri(input) {
    const [kawasan, kategori] = await Promise.all([
      adminRepository.findKawasanById(input.kawasanId),
      adminRepository.findKategoriById(input.kategoriId),
    ]);
    if (!kawasan) {
      throw new AppError(404, "KAWASAN_NOT_FOUND", "Kawasan tidak ditemukan.");
    }
    if (!kategori) {
      throw new AppError(404, "KATEGORI_NOT_FOUND", "Kategori tidak ditemukan.");
    }

    const materi = await adminRepository.createMateri({
      kawasanId: input.kawasanId,
      kategoriId: input.kategoriId,
      judul: input.judul,
      isi: input.isi,
      gambarUrl: input.gambarUrl ?? null,
      sumber: input.sumber,
      terverifikasi: input.terverifikasi ?? false,
    });
    return { materi };
  },

  async updateMateri(id, input) {
    const existing = await adminRepository.findMateriById(id);
    if (!existing) {
      throw new AppError(404, "MATERI_NOT_FOUND", "Materi tidak ditemukan.");
    }

    if (input.kawasanId !== undefined) {
      const kawasan = await adminRepository.findKawasanById(input.kawasanId);
      if (!kawasan) throw new AppError(404, "KAWASAN_NOT_FOUND", "Kawasan tidak ditemukan.");
    }
    if (input.kategoriId !== undefined) {
      const kategori = await adminRepository.findKategoriById(input.kategoriId);
      if (!kategori) throw new AppError(404, "KATEGORI_NOT_FOUND", "Kategori tidak ditemukan.");
    }

    const materi = await adminRepository.updateMateri(id, input);
    return { materi };
  },

  async deleteMateri(id) {
    const existing = await adminRepository.findMateriById(id);
    if (!existing) {
      throw new AppError(404, "MATERI_NOT_FOUND", "Materi tidak ditemukan.");
    }
    await adminRepository.updateMateri(id, { aktif: false });
    return { message: "Materi berhasil dinonaktifkan." };
  },

  // === PERMAINAN ===
  async listPermainan(filters) {
    const rows = await adminRepository.findAllPermainan(filters);
    return {
      permainan: rows.map((row) => ({
        id: row.id,
        judul: row.judul,
        jenis: row.jenis,
        kawasanId: row.kawasanId,
        kawasan: row.kawasan,
        aktif: row.aktif,
        jumlahSoal: row._count.soal,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })),
    };
  },

  async createPermainan(input) {
    if (input.kawasanId) {
      const kawasan = await adminRepository.findKawasanById(input.kawasanId);
      if (!kawasan) throw new AppError(404, "KAWASAN_NOT_FOUND", "Kawasan tidak ditemukan.");
    }

    const permainan = await adminRepository.createPermainan({
      judul: input.judul,
      jenis: input.jenis,
      kawasanId: input.kawasanId ?? null,
    });
    return { permainan };
  },

  async updatePermainan(id, input) {
    const existing = await adminRepository.findPermainanById(id);
    if (!existing) {
      throw new AppError(404, "PERMAINAN_NOT_FOUND", "Permainan tidak ditemukan.");
    }

    if (input.kawasanId) {
      const kawasan = await adminRepository.findKawasanById(input.kawasanId);
      if (!kawasan) throw new AppError(404, "KAWASAN_NOT_FOUND", "Kawasan tidak ditemukan.");
    }

    const permainan = await adminRepository.updatePermainan(id, input);
    return { permainan };
  },

  async deletePermainan(id) {
    const existing = await adminRepository.findPermainanById(id);
    if (!existing) {
      throw new AppError(404, "PERMAINAN_NOT_FOUND", "Permainan tidak ditemukan.");
    }
    await adminRepository.updatePermainan(id, { aktif: false });
    return { message: "Permainan berhasil dinonaktifkan." };
  },

  // === SOAL ===
  async listSoal(filters) {
    const soal = await adminRepository.findAllSoal(filters);
    return { soal };
  },

  async createSoal(input) {
    const permainan = await adminRepository.findPermainanById(input.permainanId);
    if (!permainan) {
      throw new AppError(404, "PERMAINAN_NOT_FOUND", "Permainan tidak ditemukan.");
    }

    const soal = await adminRepository.createSoal(
      {
        permainanId: input.permainanId,
        pertanyaan: input.pertanyaan,
        gambarUrl: input.gambarUrl ?? null,
        penjelasan: input.penjelasan,
        urutan: input.urutan ?? 0,
      },
      input.opsi
    );
    return { soal };
  },

  async updateSoal(id, input) {
    const existing = await adminRepository.findSoalById(id);
    if (!existing) {
      throw new AppError(404, "SOAL_NOT_FOUND", "Soal tidak ditemukan.");
    }

    const { opsi, ...soalData } = input;
    const soal = await adminRepository.updateSoal(id, soalData, opsi);
    return { soal };
  },

  async deleteSoal(id) {
    const existing = await adminRepository.findSoalById(id);
    if (!existing) {
      throw new AppError(404, "SOAL_NOT_FOUND", "Soal tidak ditemukan.");
    }
    await adminRepository.updateSoal(id, { aktif: false });
    return { message: "Soal berhasil dinonaktifkan." };
  },
};
