import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signAuthToken(payload) {
  const options = {
    expiresIn: env.JWT_EXPIRES_IN,
  };

  return jwt.sign(
    {
      sub: String(payload.sub),
      role: payload.role,
      ...(payload.kelasId !== undefined ? { kelasId: payload.kelasId } : {}),
    },
    env.JWT_SECRET,
    options
  );
}

export function verifyAuthToken(token) {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const sub = Number(decoded.sub);
    if (!Number.isInteger(sub) || sub <= 0) {
      return null;
    }
    if (decoded.role !== "SISWA" && decoded.role !== "GURU" && decoded.role !== "ADMIN") {
      return null;
    }
    return {
      sub,
      role: decoded.role,
      ...(typeof decoded.kelasId === "number" ? { kelasId: decoded.kelasId } : {}),
    };
  } catch {
    return null;
  }
}
