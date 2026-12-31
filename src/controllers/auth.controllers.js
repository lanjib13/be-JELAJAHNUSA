import { env } from "../config/env.js";
import { authService } from "../services/auth.services.js";

const COOKIE_MAX_AGE_MS = 12 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.COOKIE_SECURE,
    path: "/",
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

export const authController = {
  async loginPengguna(req, res, next) {
    try {
      const result = await authService.loginPengguna(req.body);
      res.cookie(env.COOKIE_NAME, result.token, getCookieOptions());
      res.json({ user: result.user });
    } catch (error) {
      next(error);
    }
  },

  async loginSiswa(req, res, next) {
    try {
      const result = await authService.loginSiswa(req.body);
      res.cookie(env.COOKIE_NAME, result.token, getCookieOptions());
      res.json({ user: result.user });
    } catch (error) {
      next(error);
    }
  },

  logout(_req, res) {
    res.clearCookie(env.COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.COOKIE_SECURE,
      path: "/",
    });
    res.json({ message: "Berhasil keluar." });
  },

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.auth);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  },
};
