import { Router } from "express";
import { belajarController } from "../controllers/belajar.controllers.js";

export const belajarRouter = Router();

belajarRouter.get("/", belajarController.getAll);
