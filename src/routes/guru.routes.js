import { Router } from "express";
import { guruController } from "../controllers/guru.controllers.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createKelasSchema,
  createSiswaSchema,
  idParamSchema,
  updateSiswaSchema,
} from "../validators/guru.validators.js";

export const guruRouter = Router();

guruRouter.use(requireAuth, requireRole("GURU"));

guruRouter.get("/kelas", guruController.listKelas);
guruRouter.post("/kelas", validate({ body: createKelasSchema }), guruController.createKelas);
guruRouter.get("/kelas/:id/siswa", validate({ params: idParamSchema }), guruController.listSiswaByKelas);
guruRouter.post(
  "/kelas/:id/siswa",
  validate({
    params: idParamSchema,
    body: createSiswaSchema,
  }),
  guruController.createSiswa
);

guruRouter.patch(
  "/siswa/:id",
  validate({
    params: idParamSchema,
    body: updateSiswaSchema,
  }),
  guruController.updateSiswa
);
guruRouter.delete("/siswa/:id", validate({ params: idParamSchema }), guruController.deleteSiswa);
guruRouter.get(
  "/siswa/:id/progres",
  validate({ params: idParamSchema }),
  guruController.getSiswaProgres
);
