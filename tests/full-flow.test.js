import "dotenv/config";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variabel environment '${name}' wajib diset di .env untuk menjalankan tes.`);
  }
  return value;
}

const seedAdminUsername = requireEnv("SEED_ADMIN_USERNAME");
const seedAdminPassword = requireEnv("SEED_ADMIN_PASSWORD");
const seedGuruUsername = requireEnv("SEED_GURU_USERNAME");
const seedGuruPassword = requireEnv("SEED_GURU_PASSWORD");
const seedKelasKode = requireEnv("SEED_KELAS_KODE");
const seedSiswaNama = requireEnv("SEED_SISWA_NAMA");
const seedSiswaPin = requireEnv("SEED_SISWA_PIN");

const app = createApp();
const runTag = Date.now().toString(36);

describe("JELAJAHNUSA Full Flow (Admin, Guru, Siswa, Poin & Badge)", () => {
  const created = {
    guruId: null,
    kelasId: null,
    kodeKelas: null,
    siswaId: null,
    materiId: null,
    permainanId: null,
    soalId: null,
  };

  afterAll(async () => {
    try {
      if (created.siswaId) {
        await prisma.percobaan.deleteMany({ where: { siswaId: created.siswaId } });
        await prisma.riwayatPoin.deleteMany({ where: { siswaId: created.siswaId } });
        await prisma.siswaBadge.deleteMany({ where: { siswaId: created.siswaId } });
        await prisma.kunjunganKawasan.deleteMany({ where: { siswaId: created.siswaId } });
        await prisma.progresMateri.deleteMany({ where: { siswaId: created.siswaId } });
        await prisma.siswa.deleteMany({ where: { id: created.siswaId } });
      }
      if (created.kelasId) {
        await prisma.kelas.deleteMany({ where: { id: created.kelasId } });
      }
      if (created.guruId) {
        await prisma.pengguna.deleteMany({ where: { id: created.guruId } });
      }
      if (created.soalId) {
        await prisma.soal.deleteMany({ where: { id: created.soalId } });
      }
      if (created.permainanId) {
        await prisma.permainan.deleteMany({ where: { id: created.permainanId } });
      }
      if (created.materiId) {
        await prisma.materi.deleteMany({ where: { id: created.materiId } });
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  it("Admin CRUD (guru, materi, permainan, soal) & otorisasi 403 non-admin", async () => {
    // Cek siswa tidak boleh akses /admin/*
    const siswaAgent = request.agent(app);
    await siswaAgent.post("/api/auth/siswa/login").send({
      kodeKelas: seedKelasKode,
      namaPanggilan: seedSiswaNama,
      pin: seedSiswaPin,
    });
    const forbiddenRes = await siswaAgent.get("/api/admin/guru");
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.error.code).toBe("FORBIDDEN");

    // Login admin
    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent.post("/api/auth/login").send({
      username: seedAdminUsername,
      password: seedAdminPassword,
    });
    expect(adminLogin.status).toBe(200);

    // Ambil referensi kawasan & kategori
    const kawasanRes = await adminAgent.get("/api/kawasan");
    const firstKawasanId = kawasanRes.body.kawasan[0].id;
    const firstKategoriId = kawasanRes.body.kategori[0].id;

    // 1. Create & update guru
    const guruUsername = `guru_test_${runTag}`;
    const createGuruRes = await adminAgent.post("/api/admin/guru").send({
      nama: "Guru Uji",
      username: guruUsername,
      password: "Password123!",
    });
    expect(createGuruRes.status).toBe(201);
    expect(createGuruRes.body.guru.username).toBe(guruUsername);
    expect(createGuruRes.body.guru).not.toHaveProperty("passwordHash");
    created.guruId = createGuruRes.body.guru.id;

    const patchGuruRes = await adminAgent.patch(`/api/admin/guru/${created.guruId}`).send({
      nama: "Guru Uji Updated",
    });
    expect(patchGuruRes.status).toBe(200);
    expect(patchGuruRes.body.guru.nama).toBe("Guru Uji Updated");

    // 2. Create materi
    const createMateriRes = await adminAgent.post("/api/admin/materi").send({
      kawasanId: firstKawasanId,
      kategoriId: firstKategoriId,
      judul: `Materi Uji ${runTag}`,
      isi: "Isi materi uji singkat.",
      sumber: "Sumber Uji",
      terverifikasi: true,
    });
    expect(createMateriRes.status).toBe(201);
    created.materiId = createMateriRes.body.materi.id;

    // 3. Create permainan & soal
    const createPermainanRes = await adminAgent.post("/api/admin/permainan").send({
      judul: `Permainan Uji ${runTag}`,
      jenis: "TEBAK_RUMAH_ADAT",
      kawasanId: firstKawasanId,
    });
    expect(createPermainanRes.status).toBe(201);
    created.permainanId = createPermainanRes.body.permainan.id;

    const createSoalRes = await adminAgent.post("/api/admin/soal").send({
      permainanId: created.permainanId,
      pertanyaan: `Pertanyaan uji ${runTag}?`,
      penjelasan: "Penjelasan uji.",
      urutan: 1,
      opsi: [
        { teks: "Jawaban Benar", benar: true },
        { teks: "Jawaban Salah", benar: false },
      ],
    });
    expect(createSoalRes.status).toBe(201);
    expect(createSoalRes.body.soal.opsiJawaban).toHaveLength(2);
    created.soalId = createSoalRes.body.soal.id;

    // List soal admin menyertakan kunci jawaban (`benar`)
    const listSoalRes = await adminAgent.get(`/api/admin/soal?permainanId=${created.permainanId}`);
    expect(listSoalRes.status).toBe(200);
    expect(listSoalRes.body.soal[0].opsiJawaban[0]).toHaveProperty("benar");

    // Soft delete materi, soal, permainan
    const delSoalRes = await adminAgent.delete(`/api/admin/soal/${created.soalId}`);
    expect(delSoalRes.status).toBe(200);
    const delPermainanRes = await adminAgent.delete(`/api/admin/permainan/${created.permainanId}`);
    expect(delPermainanRes.status).toBe(200);
    const delMateriRes = await adminAgent.delete(`/api/admin/materi/${created.materiId}`);
    expect(delMateriRes.status).toBe(200);
  });

  it("Guru membuat kelas & siswa, reset PIN, serta isolasi 403 antar guru", async () => {
    const guruAgent = request.agent(app);
    const loginRes = await guruAgent.post("/api/auth/login").send({
      username: `guru_test_${runTag}`,
      password: "Password123!",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.peran).toBe("GURU");

    // Buat kelas
    const createKelasRes = await guruAgent.post("/api/guru/kelas").send({
      nama: `Kelas Uji ${runTag}`,
      tingkat: 3,
    });
    expect(createKelasRes.status).toBe(201);
    expect(createKelasRes.body.kelas.kodeKelas).toMatch(/^[A-Z0-9]{6}$/);
    created.kelasId = createKelasRes.body.kelas.id;
    created.kodeKelas = createKelasRes.body.kelas.kodeKelas;

    // Tambah siswa tanpa izin ortu dulu
    const createSiswaRes = await guruAgent
      .post(`/api/guru/kelas/${created.kelasId}/siswa`)
      .send({
        namaPanggilan: `Siti${runTag}`,
        pin: "111222",
        izinOrtu: false,
      });
    expect(createSiswaRes.status).toBe(201);
    expect(createSiswaRes.body.siswa).not.toHaveProperty("pinHash");
    expect(createSiswaRes.body.siswa.izinOrtuPada).toBeNull();
    created.siswaId = createSiswaRes.body.siswa.id;

    // Siswa belum bisa login sebelum izin ortu dicatat
    const blockedLogin = await request(app).post("/api/auth/siswa/login").send({
      kodeKelas: created.kodeKelas,
      namaPanggilan: `Siti${runTag}`,
      pin: "111222",
    });
    expect(blockedLogin.status).toBe(403);
    expect(blockedLogin.body.error.code).toBe("PARENTAL_CONSENT_REQUIRED");

    // Guru reset PIN & aktifkan izin ortu
    const patchRes = await guruAgent.patch(`/api/guru/siswa/${created.siswaId}`).send({
      pin: "654321",
      izinOrtu: true,
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.siswa.izinOrtuPada).not.toBeNull();

    // Cek guru lain dari env DITOLAK (403) saat akses kelas/siswa milik guru_test
    const otherGuruAgent = request.agent(app);
    await otherGuruAgent.post("/api/auth/login").send({
      username: seedGuruUsername,
      password: seedGuruPassword,
    });
    const denyKelas = await otherGuruAgent.get(`/api/guru/kelas/${created.kelasId}/siswa`);
    expect(denyKelas.status).toBe(403);
    const denyProgres = await otherGuruAgent.get(`/api/guru/siswa/${created.siswaId}/progres`);
    expect(denyProgres.status).toBe(403);

    // Guru pemilik bisa melihat daftar siswa
    const listSiswaRes = await guruAgent.get(`/api/guru/kelas/${created.kelasId}/siswa`);
    expect(listSiswaRes.status).toBe(200);
    expect(listSiswaRes.body.siswa).toHaveLength(1);
  });

  it("Siswa login: kunjungan 7 kawasan (badge Penjelajah Nusantara) & catat materi dibaca", async () => {
    const siswaAgent = request.agent(app);
    const loginRes = await siswaAgent.post("/api/auth/siswa/login").send({
      kodeKelas: created.kodeKelas,
      namaPanggilan: `Siti${runTag}`,
      pin: "654321",
    });
    expect(loginRes.status).toBe(200);

    // Ambil 7 kawasan
    const kawasanList = await prisma.kawasan.findMany({ orderBy: { urutan: "asc" } });
    expect(kawasanList).toHaveLength(7);

    // Kunjungi kawasan pertama 2x -> idempoten (+5 lalu +0)
    const visit1 = await siswaAgent.put(`/api/me/kunjungan/${kawasanList[0].id}`);
    expect(visit1.status).toBe(200);
    expect(visit1.body.kunjunganBaru).toBe(true);
    expect(visit1.body.poinDiperoleh).toBe(5);

    const visit1Again = await siswaAgent.put(`/api/me/kunjungan/${kawasanList[0].id}`);
    expect(visit1Again.status).toBe(200);
    expect(visit1Again.body.kunjunganBaru).toBe(false);
    expect(visit1Again.body.poinDiperoleh).toBe(0);

    // Kunjungi 6 kawasan sisanya -> harus dapat badge penjelajah_nusantara pada kunjungan ke-7
    let lastVisit;
    for (let i = 1; i < kawasanList.length; i += 1) {
      lastVisit = await siswaAgent.put(`/api/me/kunjungan/${kawasanList[i].id}`);
      expect(lastVisit.status).toBe(200);
      expect(lastVisit.body.poinDiperoleh).toBe(5);
    }
    expect(lastVisit.body.badgeBaru.some((b) => b.kode === "penjelajah_nusantara")).toBe(true);

    // Catat materi dibaca
    const sampleMateri = await prisma.materi.findFirst({
      where: { terverifikasi: true, aktif: true },
    });
    const readRes = await siswaAgent.put(`/api/me/materi/${sampleMateri.id}`);
    expect(readRes.status).toBe(200);
    expect(readRes.body.baruDibaca).toBe(true);
  }, 120000);

  it("Siswa login: Kuis Nusantara (badge Juara Kuis), idempotensi poin & progres dilihat guru", async () => {
    const siswaAgent = request.agent(app);
    const loginRes = await siswaAgent.post("/api/auth/siswa/login").send({
      kodeKelas: created.kodeKelas,
      namaPanggilan: `Siti${runTag}`,
      pin: "654321",
    });
    expect(loginRes.status).toBe(200);

    // Main Kuis Nusantara dengan semua jawaban benar
    const kuis = await prisma.permainan.findFirst({
      where: { jenis: "KUIS_NUSANTARA", aktif: true },
      include: {
        soal: {
          where: { aktif: true },
          include: { opsiJawaban: true },
          orderBy: { urutan: "asc" },
        },
      },
    });
    expect(kuis).not.toBeNull();

    const start1 = await siswaAgent.post(`/api/permainan/${kuis.id}/percobaan`);
    expect(start1.status).toBe(201);
    const percobaan1Id = start1.body.percobaan.id;

    for (const soal of kuis.soal) {
      const benarOpsi = soal.opsiJawaban.find((o) => o.benar);
      const ansRes = await siswaAgent.post(`/api/percobaan/${percobaan1Id}/jawaban`).send({
        soalId: soal.id,
        opsiId: benarOpsi.id,
      });
      expect(ansRes.status).toBe(200);
      expect(ansRes.body.benar).toBe(true);
      expect(ansRes.body.poinDiperoleh).toBe(10);
    }

    const finish1 = await siswaAgent.post(`/api/percobaan/${percobaan1Id}/selesai`);
    expect(finish1.status).toBe(200);
    expect(finish1.body.percobaan.skor).toBe(100);
    expect(finish1.body.bonusPoin).toBe(20);
    expect(finish1.body.badgeBaru.some((b) => b.kode === "juara_kuis")).toBe(true);

    // Ulangi Kuis Nusantara -> poin dan badge tidak boleh berlipat (idempoten)
    const start2 = await siswaAgent.post(`/api/permainan/${kuis.id}/percobaan`);
    expect(start2.status).toBe(201);
    const percobaan2Id = start2.body.percobaan.id;

    for (const soal of kuis.soal) {
      const benarOpsi = soal.opsiJawaban.find((o) => o.benar);
      const ansRes = await siswaAgent.post(`/api/percobaan/${percobaan2Id}/jawaban`).send({
        soalId: soal.id,
        opsiId: benarOpsi.id,
      });
      expect(ansRes.status).toBe(200);
      expect(ansRes.body.poinDiperoleh).toBe(0);
    }

    const finish2 = await siswaAgent.post(`/api/percobaan/${percobaan2Id}/selesai`);
    expect(finish2.status).toBe(200);
    expect(finish2.body.bonusPoin).toBe(0);
    expect(finish2.body.badgeBaru).toHaveLength(0);

    // Cek total progres siswa: 7*5 (kawasan) + kuis.soal.length*10 + 20 (bonus)
    const expectedPoin = 7 * 5 + kuis.soal.length * 10 + 20;
    const progresRes = await siswaAgent.get("/api/me/progres");
    expect(progresRes.status).toBe(200);
    expect(progresRes.body.totalPoin).toBe(expectedPoin);
    expect(progresRes.body.jumlahKunjungan).toBe(7);
    expect(progresRes.body.badge).toHaveLength(2);
    expect(progresRes.body.jumlahMateriDibaca).toBe(1);
    expect(progresRes.body.riwayatPercobaan).toHaveLength(2);

    // Guru pemilik bisa melihat progres siswa yang sama
    const guruAgent = request.agent(app);
    await guruAgent.post("/api/auth/login").send({
      username: `guru_test_${runTag}`,
      password: "Password123!",
    });
    const guruViewProgres = await guruAgent.get(`/api/guru/siswa/${created.siswaId}/progres`);
    expect(guruViewProgres.status).toBe(200);
    expect(guruViewProgres.body.progres.totalPoin).toBe(expectedPoin);
  }, 120000);
});
