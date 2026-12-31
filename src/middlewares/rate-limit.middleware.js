import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const skipInTest = () => env.NODE_ENV === "test";

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Terlalu banyak permintaan. Coba sebentar lagi ya.",
    },
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    error: {
      code: "TOO_MANY_LOGIN_ATTEMPTS",
      message: "Terlalu banyak percobaan login. Silakan tunggu beberapa menit.",
    },
  },
});

export const cekJawabanLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Terlalu banyak pengecekan jawaban. Istirahat sebentar ya.",
    },
  },
});
