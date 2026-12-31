import { allowedOrigins, env } from "../config/env.js";
import { AppError } from "../utils/errors.js";

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function extractOrigin(urlValue) {
  try {
    return new URL(urlValue).origin;
  } catch {
    return null;
  }
}

/**
 * Proteksi CSRF berbasis verifikasi Origin/Referer untuk request mutasi yang membawa cookie sesi.
 */
export function csrfMiddleware(req, _res, next) {
  if (env.NODE_ENV === "test") {
    next();
    return;
  }

  if (!MUTATION_METHODS.has(req.method)) {
    next();
    return;
  }

  const hasSessionCookie = Boolean(req.cookies?.[env.COOKIE_NAME]);
  if (!hasSessionCookie) {
    next();
    return;
  }

  const originHeader = req.get("origin");
  const refererHeader = req.get("referer");
  const candidate = originHeader
    ? extractOrigin(originHeader)
    : refererHeader
      ? extractOrigin(refererHeader)
      : null;

  if (!candidate) {
    if (env.NODE_ENV === "production") {
      next(new AppError(403, "CSRF_BLOCKED", "Permintaan ditolak karena asal tidak terverifikasi."));
      return;
    }
    next();
    return;
  }

  if (!allowedOrigins.includes(candidate)) {
    next(new AppError(403, "CSRF_BLOCKED", "Asal permintaan tidak diizinkan."));
    return;
  }

  next();
}
