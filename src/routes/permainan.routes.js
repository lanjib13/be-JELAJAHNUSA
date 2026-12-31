import { Router } from "express";
import { permainanController } from "../controllers/permainan.controllers.js";
import { progresController } from "../controllers/progres.controllers.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { cekJawabanLimiter } from "../middlewares/rate-limit.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  cekJawabanBodySchema,
  idParamSchema,
  permainanQuerySchema,
} from "../validators/permainan.validators.js";

export const permainanRouter = Router();
export const soalRouter = Router();

permainanRouter.get("/", validate({ query: permainanQuerySchema }), permainanController.list);
permainanRouter.get("/:id/soal", validate({ params: idParamSchema }), permainanController.listSoal);
permainanRouter.post(
  "/:id/percobaan",
  requireAuth,
  requireRole("SISWA"),
  validate({ params: idParamSchema }),
  progresController.mulaiPercobaan
);

soalRouter.post(
  "/:id/cek",
  cekJawabanLimiter,
  validate({
    params: idParamSchema,
    body: cekJawabanBodySchema,
  }),
  permainanController.cekJawaban
);
