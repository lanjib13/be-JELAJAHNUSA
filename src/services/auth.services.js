import { authRepository } from "../repositories/auth.repositories.js";
import { AppError } from "../utils/errors.js";
import { verifySecret } from "../utils/hash.js";
import { signAuthToken } from "../utils/jwt.js";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 menit

function isAccountLocked(terkunciSampai) {
  return Boolean(terkunciSampai && terkunciSampai.getTime() > Date.now());
}

export const authService = {
  async loginPengguna(input) {
    const pengguna = await authRepository.findPenggunaByUsername(input.username);
    if (!pengguna || !pengguna.aktif) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Username atau kata sandi salah.");
    }

    if (isAccountLocked(pengguna.terkunciSampai)) {
      throw new AppError(
        423,
        "ACCOUNT_LOCKED",
        "Akun dikunci sementara karena terlalu banyak percobaan gagal. Coba lagi nanti."
      );
    }

    const valid = await verifySecret(pengguna.passwordHash, input.password);
    if (!valid) {
      const nextFailures = pengguna.gagalLogin + 1;
      const lockUntil =
        nextFailures >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION_MS) : null;
      await authRepository.incrementPenggunaGagal(pengguna.id, nextFailures, lockUntil);
      throw new AppError(401, "INVALID_CREDENTIALS", "Username atau kata sandi salah.");
    }

    if (pengguna.gagalLogin > 0 || pengguna.terkunciSampai) {
      await authRepository.resetPenggunaGagal(pengguna.id);
    }

    const payload = {
      sub: pengguna.id,
      role: pengguna.peran,
    };

    return {
      token: signAuthToken(payload),
      user: {
        id: pengguna.id,
        nama: pengguna.nama,
        username: pengguna.username,
        peran: pengguna.peran,
      },
    };
  },

  async loginSiswa(input) {
    const kodeKelas = input.kodeKelas.toUpperCase();
    const kelas = await authRepository.findKelasByKode(kodeKelas);
    if (!kelas || !kelas.aktif) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Kode kelas, nama panggilan, atau PIN salah.");
    }

    const siswa = await authRepository.findSiswaByKelasAndNama(kelas.id, input.namaPanggilan);
    if (!siswa || !siswa.aktif || !siswa.kelas.aktif) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Kode kelas, nama panggilan, atau PIN salah.");
    }

    if (isAccountLocked(siswa.terkunciSampai)) {
      throw new AppError(
        423,
        "ACCOUNT_LOCKED",
        "Akun sementara dikunci karena 5 kali salah PIN. Minta bantuan guru untuk reset PIN."
      );
    }

    const valid = await verifySecret(siswa.pinHash, input.pin);
    if (!valid) {
      const nextFailures = siswa.gagalLogin + 1;
      const lockUntil =
        nextFailures >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION_MS) : null;
      await authRepository.incrementSiswaGagal(siswa.id, nextFailures, lockUntil);
      throw new AppError(401, "INVALID_CREDENTIALS", "Kode kelas, nama panggilan, atau PIN salah.");
    }

    if (!siswa.izinOrtuPada) {
      throw new AppError(
        403,
        "PARENTAL_CONSENT_REQUIRED",
        "Akun belum aktif karena persetujuan orang tua/wali belum dicatat."
      );
    }

    if (siswa.gagalLogin > 0 || siswa.terkunciSampai) {
      await authRepository.resetSiswaGagal(siswa.id);
    }

    const payload = {
      sub: siswa.id,
      role: "SISWA",
      kelasId: siswa.kelasId,
    };

    return {
      token: signAuthToken(payload),
      user: {
        id: siswa.id,
        namaPanggilan: siswa.namaPanggilan,
        peran: "SISWA",
        kelas: {
          id: siswa.kelas.id,
          nama: siswa.kelas.nama,
          tingkat: siswa.kelas.tingkat,
          kodeKelas: siswa.kelas.kodeKelas,
        },
      },
    };
  },

  async getMe(auth) {
    if (auth.role === "SISWA") {
      const siswa = await authRepository.findSiswaById(auth.sub);
      if (!siswa || !siswa.aktif) {
        throw new AppError(401, "UNAUTHORIZED", "Akun tidak ditemukan atau sudah tidak aktif.");
      }
      return {
        id: siswa.id,
        namaPanggilan: siswa.namaPanggilan,
        peran: "SISWA",
        kelas: siswa.kelas,
      };
    }

    const pengguna = await authRepository.findPenggunaById(auth.sub);
    if (!pengguna || !pengguna.aktif) {
      throw new AppError(401, "UNAUTHORIZED", "Akun tidak ditemukan atau sudah tidak aktif.");
    }

    return {
      id: pengguna.id,
      nama: pengguna.nama,
      username: pengguna.username,
      peran: pengguna.peran,
    };
  },
};
