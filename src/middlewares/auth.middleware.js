import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { verifyAuthToken } from "../utils/jwt.js";

export function requireAuth(req, _res, next) {
  const token = req.cookies?.[env.COOKIE_NAME];

  if (!token) {
    next(new AppError(401, "UNAUTHORIZED", "Silakan masuk terlebih dahulu."));
    return;
  }

  const payload = verifyAuthToken(token);
  if (!payload) {
    next(new AppError(401, "INVALID_SESSION", "Sesi tidak valid atau sudah berakhir."));
    return;
  }

  req.auth = payload;
  next();
}
