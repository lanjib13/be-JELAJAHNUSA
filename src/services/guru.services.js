import { guruRepository } from "../repositories/guru.repositories.js";
import { progresService } from "./progres.services.js";
import { AppError } from "../utils/errors.js";
import { hashSecret } from "../utils/hash.js";
import { generateKodeKelas } from "../utils/kelas-code.js";

async function generateUniqueKodeKelas() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateKodeKelas(6);
    const exists = await guruRepository.findKelasByKode(code);
    if (!exists) {
      return code;
    }
  }
  throw new AppError(500, "KODE_KELAS_FAILED", "Gagal membuat kode kelas unik. Silakan coba lagi.");
}

async function assertKelasOwnership(guruId, kelasId) {
  const kelas = await guruRepository.findKelasById(kelasId);
  if (!kelas) {
    throw new AppError(404, "KELAS_NOT_FOUND", "Kelas tidak ditemukan.");
  }
  if (kelas.guruId !== guruId) {
    throw new AppError(403, "FORBIDDEN", "Kamu tidak memiliki akses ke kelas ini.");
  }
  return kelas;
}

async function assertSiswaOwnership(guruId, siswaId) {
  const siswa = await guruRepository.findSiswaWithKelasById(siswaId);
  if (!siswa || !siswa.kelas.aktif) {
    throw new AppError(404, "SISWA_NOT_FOUND", "Siswa tidak ditemukan.");
  }
  if (siswa.kelas.guruId !== guruId) {
    throw new AppError(403, "FORBIDDEN", "Kamu tidak memiliki akses ke siswa ini.");
  }
  return siswa;
}

export const guruService = {
  async listKelas(guruId) {
    const rows = await guruRepository.findKelasByGuru(guruId);
    return {
      kelas: rows.map((row) => ({
        id: row.id,
        nama: row.nama,
        tingkat: row.tingkat,
        kodeKelas: row.kodeKelas,
        jumlahSiswa: row._count.siswa,
        createdAt: row.createdAt,
      })),
    };
  },

  async createKelas(guruId, { nama, tingkat }) {
    const kodeKelas = await generateUniqueKodeKelas();
    const kelas = await guruRepository.createKelas(guruId, nama, tingkat, kodeKelas);
    return { kelas };
  },

  async listSiswaByKelas(guruId, kelasId) {
    const kelas = await assertKelasOwnership(guruId, kelasId);
    const rows = await guruRepository.findSiswaByKelasWithStats(kelas.id);

    return {
      kelas: {
        id: kelas.id,
        nama: kelas.nama,
        tingkat: kelas.tingkat,
        kodeKelas: kelas.kodeKelas,
      },
      siswa: rows.map((row) => ({
        id: row.id,
        namaPanggilan: row.namaPanggilan,
        izinOrtuPada: row.izinOrtuPada,
        terkunci: Boolean(row.terkunciSampai && row.terkunciSampai.getTime() > Date.now()),
        terkunciSampai: row.terkunciSampai,
        totalPoin: row.riwayatPoin.reduce((acc, item) => acc + item.poin, 0),
        jumlahKunjungan: row._count.kunjunganKawasan,
        jumlahBadge: row._count.badge,
        jumlahMateriDibaca: row._count.progresMateri,
        createdAt: row.createdAt,
      })),
    };
  },

  async createSiswa(guruId, kelasId, input) {
    const kelas = await assertKelasOwnership(guruId, kelasId);
    const existing = await guruRepository.findSiswaByKelasAndNama(kelas.id, input.namaPanggilan);
    if (existing) {
      throw new AppError(
        409,
        "SISWA_EXISTS",
        `Nama panggilan '${input.namaPanggilan}' sudah terdaftar di kelas ini.`
      );
    }

    const pinHash = await hashSecret(input.pin);
    const siswa = await guruRepository.createSiswa({
      kelasId: kelas.id,
      namaPanggilan: input.namaPanggilan,
      pinHash,
      izinOrtuPada: input.izinOrtu ? new Date() : null,
      aktif: true,
    });

    return { siswa };
  },

  async updateSiswa(guruId, siswaId, input) {
    const siswa = await assertSiswaOwnership(guruId, siswaId);
    const updateData = {};

    if (input.namaPanggilan !== undefined) {
      updateData.namaPanggilan = input.namaPanggilan;
    }
    if (input.pin !== undefined) {
      updateData.pinHash = await hashSecret(input.pin);
      updateData.gagalLogin = 0;
      updateData.terkunciSampai = null;
    }
    if (input.izinOrtu !== undefined) {
      updateData.izinOrtuPada = input.izinOrtu ? siswa.izinOrtuPada ?? new Date() : null;
    }
    if (input.bukaKunci) {
      updateData.gagalLogin = 0;
      updateData.terkunciSampai = null;
    }

    const updated = await guruRepository.updateSiswa(siswa.id, updateData);
    return { siswa: updated };
  },

  async deleteSiswa(guruId, siswaId) {
    const siswa = await assertSiswaOwnership(guruId, siswaId);
    await guruRepository.softDeleteSiswa(siswa.id);
    return { message: "Siswa berhasil dihapus." };
  },

  async getSiswaProgres(guruId, siswaId) {
    const siswa = await assertSiswaOwnership(guruId, siswaId);
    const progres = await progresService.getProgresSiswa(siswa.id);

    return {
      siswa: {
        id: siswa.id,
        namaPanggilan: siswa.namaPanggilan,
        izinOrtuPada: siswa.izinOrtuPada,
        kelas: {
          id: siswa.kelas.id,
          nama: siswa.kelas.nama,
          tingkat: siswa.kelas.tingkat,
          kodeKelas: siswa.kelas.kodeKelas,
        },
      },
      progres,
    };
  },
};
