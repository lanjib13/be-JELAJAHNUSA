import { Router } from "express";
import { progresController } from "../controllers/progres.controllers.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  idParamSchema,
  kawasanIdParamSchema,
  kirimJawabanBodySchema,
  materiIdParamSchema,
} from "../validators/progres.validators.js";

export const percobaanRouter = Router();
export const meRouter = Router();

percobaanRouter.post(
  "/:id/jawaban",
  requireAuth,
  requireRole("SISWA"),
  validate({
    params: idParamSchema,
    body: kirimJawabanBodySchema,
  }),
  progresController.kirimJawaban
);

percobaanRouter.post(
  "/:id/selesai",
  requireAuth,
  requireRole("SISWA"),
  validate({ params: idParamSchema }),
  progresController.selesaiPercobaan
);

meRouter.put(
  "/kunjungan/:kawasanId",
  requireAuth,
  requireRole("SISWA"),
  validate({ params: kawasanIdParamSchema }),
  progresController.catatKunjungan
);

meRouter.put(
  "/materi/:materiId",
  requireAuth,
  requireRole("SISWA"),
  validate({ params: materiIdParamSchema }),
  progresController.catatMateri
);

meRouter.get("/progres", requireAuth, requireRole("SISWA"), progresController.getMyProgres);
