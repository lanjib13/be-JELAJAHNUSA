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
const seedKelasKode = requireEnv("SEED_KELAS_KODE");
const seedSiswaNama = requireEnv("SEED_SISWA_NAMA");
const seedSiswaPin = requireEnv("SEED_SISWA_PIN");

const app = createApp();

describe("JELAJAHNUSA Backend API", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("GET /api/health mengembalikan status ok dan database connected", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
    expect(typeof res.body.timestamp).toBe("string");
  });

  it("GET /api/kawasan mengembalikan 7 kawasan dengan total 38 provinsi, kategori & badge", async () => {
    const res = await request(app).get("/api/kawasan");
    expect(res.status).toBe(200);
    expect(res.body.kawasan).toHaveLength(7);
    expect(res.body.totalProvinsi).toBe(38);
    expect(res.body.kategori).toHaveLength(6);
    expect(res.body.badge.length).toBeGreaterThanOrEqual(4);
    expect(res.body.kawasan[0].gambarTab.budaya).toContain("supabase.co/storage");
    expect(res.body.kawasan[0].provinsi.length).toBe(10);
  });

  it("GET /api/belajar mengembalikan simbolPeta, arahKompas, keberagaman & kuis latihan", async () => {
    const res = await request(app).get("/api/belajar");
    expect(res.status).toBe(200);
    expect(res.body.simbolPeta).toHaveLength(4);
    expect(res.body.arahKompas).toHaveLength(8);
    expect(res.body.keberagaman).toHaveLength(3);
    expect(res.body.keberagaman[0].image).toContain("supabase.co/storage");
    expect(res.body.kuis?.permainanId).toBeGreaterThan(0);
  });

  it("GET /api/permainan mendukung filter jenis baru (TANTANGAN_KAWASAN, LATIHAN_BELAJAR, KUIS_PANDO)", async () => {
    const [tRes, lRes, pRes] = await Promise.all([
      request(app).get("/api/permainan?jenis=TANTANGAN_KAWASAN"),
      request(app).get("/api/permainan?jenis=LATIHAN_BELAJAR"),
      request(app).get("/api/permainan?jenis=KUIS_PANDO"),
    ]);
    expect(tRes.status).toBe(200);
    expect(tRes.body.permainan).toHaveLength(7);
    expect(lRes.status).toBe(200);
    expect(lRes.body.permainan).toHaveLength(1);
    expect(pRes.status).toBe(200);
    expect(pRes.body.permainan).toHaveLength(1);
  });

  it("GET /api/kawasan/sumatra/materi hanya mengembalikan materi terverifikasi", async () => {
    const res = await request(app).get("/api/kawasan/sumatra/materi");
    expect(res.status).toBe(200);
    expect(res.body.kawasan.slug).toBe("sumatra");
    expect(res.body.materi.length).toBeGreaterThan(0);

    const filterRes = await request(app).get("/api/kawasan/sumatra/materi?kategori=kuliner");
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.materi.length).toBeGreaterThan(0);
    for (const item of filterRes.body.materi) {
      expect(item.kategori.slug).toBe("kuliner");
    }
  });

  it("GET /api/permainan & /soal menyembunyikan kunci jawaban", async () => {
    const listRes = await request(app).get("/api/permainan");
    expect(listRes.status).toBe(200);
    expect(listRes.body.permainan.length).toBe(5);

    const firstId = listRes.body.permainan[0].id;
    const soalRes = await request(app).get(`/api/permainan/${firstId}/soal`);
    expect(soalRes.status).toBe(200);
    expect(soalRes.body.soal.length).toBeGreaterThan(0);

    for (const soal of soalRes.body.soal) {
      expect(soal.opsi.length).toBeGreaterThan(0);
      for (const opsi of soal.opsi) {
        expect(opsi).not.toHaveProperty("benar");
      }
    }
  });

  it("POST /api/soal/:id/cek memvalidasi jawaban tamu dan mengirim penjelasan", async () => {
    const listRes = await request(app).get("/api/permainan");
    const firstId = listRes.body.permainan[0].id;
    const soalRes = await request(app).get(`/api/permainan/${firstId}/soal`);
    const soal = soalRes.body.soal[0];
    const opsiId = soal.opsi[0].id;

    const cekRes = await request(app).post(`/api/soal/${soal.id}/cek`).send({ opsiId });
    expect(cekRes.status).toBe(200);
    expect(typeof cekRes.body.benar).toBe("boolean");
    expect(typeof cekRes.body.kunciOpsiId).toBe("number");
    expect(typeof cekRes.body.penjelasan).toBe("string");
  });

  it("POST /api/auth/siswa/login mengembalikan cookie httpOnly dan GET /api/auth/me berhasil", async () => {
    const agent = request.agent(app);
    const loginRes = await agent.post("/api/auth/siswa/login").send({
      kodeKelas: seedKelasKode,
      namaPanggilan: seedSiswaNama,
      pin: seedSiswaPin,
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.peran).toBe("SISWA");
    const rawSetCookie = loginRes.headers["set-cookie"];
    const setCookieHeader = Array.isArray(rawSetCookie)
      ? rawSetCookie.map(String)
      : rawSetCookie
        ? [String(rawSetCookie)]
        : [];
    expect(setCookieHeader.some((cookie) => cookie.toLowerCase().includes("httponly"))).toBe(true);

    const meRes = await agent.get("/api/auth/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.peran).toBe("SISWA");
    expect(meRes.body.user.namaPanggilan).toBe(seedSiswaNama);

    const logoutRes = await agent.post("/api/auth/logout");
    expect(logoutRes.status).toBe(200);
  });

  it("POST /api/auth/login admin berhasil dan kredensial salah mengembalikan format galat standar", async () => {
    const okRes = await request(app).post("/api/auth/login").send({
      username: seedAdminUsername,
      password: seedAdminPassword,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.user.peran).toBe("ADMIN");

    const badRes = await request(app).post("/api/auth/login").send({
      username: seedAdminUsername,
      password: "salah-password",
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body.error).toBeDefined();
    expect(typeof badRes.body.error.code).toBe("string");
    expect(typeof badRes.body.error.message).toBe("string");

    // Reset gagalLogin agar tidak mempengaruhi uji berulang
    await prisma.pengguna.update({
      where: { username: seedAdminUsername },
      data: { gagalLogin: 0, terkunciSampai: null },
    });
  });

  it("Mengembalikan 404 dengan format galat standar untuk rute tidak dikenal", async () => {
    const res = await request(app).get("/api/tidak-ada");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });
});
