import { Router } from "express";
import { kawasanController } from "../controllers/kawasan.controllers.js";
import { validate } from "../middlewares/validate.middleware.js";
import { kawasanMateriQuerySchema, kawasanSlugParamsSchema } from "../validators/kawasan.validators.js";

export const kawasanRouter = Router();

kawasanRouter.get("/", kawasanController.list);
kawasanRouter.get(
  "/:slug/materi",
  validate({
    params: kawasanSlugParamsSchema,
    query: kawasanMateriQuerySchema,
  }),
  kawasanController.listMateri
);
