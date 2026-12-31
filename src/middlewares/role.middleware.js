import { AppError } from "../utils/errors.js";

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new AppError(401, "UNAUTHORIZED", "Silakan masuk terlebih dahulu."));
      return;
    }

    if (!roles.includes(req.auth.role)) {
      next(new AppError(403, "FORBIDDEN", "Kamu tidak memiliki akses ke fitur ini."));
      return;
    }

    next();
  };
}
