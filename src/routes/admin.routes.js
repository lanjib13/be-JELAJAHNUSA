import { Router } from "express";
import { adminController } from "../controllers/admin.controllers.js";
import { storageController, uploadSingleMiddleware } from "../controllers/storage.controllers.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createGuruSchema,
  createMateriSchema,
  createPermainanSchema,
  createSoalSchema,
  idParamSchema,
  listMateriQuerySchema,
  listPermainanQuerySchema,
  listSoalQuerySchema,
  updateGuruSchema,
  updateMateriSchema,
  updatePermainanSchema,
  updateSoalSchema,
} from "../validators/admin.validators.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));

// Guru
adminRouter.get("/guru", adminController.listGuru);
adminRouter.post("/guru", validate({ body: createGuruSchema }), adminController.createGuru);
adminRouter.patch(
  "/guru/:id",
  validate({ params: idParamSchema, body: updateGuruSchema }),
  adminController.updateGuru
);
adminRouter.delete("/guru/:id", validate({ params: idParamSchema }), adminController.deleteGuru);

// Materi
adminRouter.get("/materi", validate({ query: listMateriQuerySchema }), adminController.listMateri);
adminRouter.post("/materi", validate({ body: createMateriSchema }), adminController.createMateri);
adminRouter.patch(
  "/materi/:id",
  validate({ params: idParamSchema, body: updateMateriSchema }),
  adminController.updateMateri
);
adminRouter.delete("/materi/:id", validate({ params: idParamSchema }), adminController.deleteMateri);

// Permainan
adminRouter.get(
  "/permainan",
  validate({ query: listPermainanQuerySchema }),
  adminController.listPermainan
);
adminRouter.post(
  "/permainan",
  validate({ body: createPermainanSchema }),
  adminController.createPermainan
);
adminRouter.patch(
  "/permainan/:id",
  validate({ params: idParamSchema, body: updatePermainanSchema }),
  adminController.updatePermainan
);
adminRouter.delete(
  "/permainan/:id",
  validate({ params: idParamSchema }),
  adminController.deletePermainan
);

// Soal
adminRouter.get("/soal", validate({ query: listSoalQuerySchema }), adminController.listSoal);
adminRouter.post("/soal", validate({ body: createSoalSchema }), adminController.createSoal);
adminRouter.patch(
  "/soal/:id",
  validate({ params: idParamSchema, body: updateSoalSchema }),
  adminController.updateSoal
);
adminRouter.delete("/soal/:id", validate({ params: idParamSchema }), adminController.deleteSoal);

// Upload media ke Supabase Storage
adminRouter.post("/upload", uploadSingleMiddleware, storageController.upload);
adminRouter.delete("/upload", storageController.remove);
