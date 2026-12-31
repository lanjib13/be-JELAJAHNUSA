import { Router } from "express";
import { authController } from "../controllers/auth.controllers.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { loginPenggunaSchema, loginSiswaSchema } from "../validators/auth.validators.js";

export const authRouter = Router();

authRouter.post("/login", authLimiter, validate({ body: loginPenggunaSchema }), authController.loginPengguna);
authRouter.post("/siswa/login", authLimiter, validate({ body: loginSiswaSchema }), authController.loginSiswa);
authRouter.post("/logout", requireAuth, authController.logout);
authRouter.get("/me", requireAuth, authController.me);
