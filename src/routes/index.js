import { Router } from "express";
import { adminRouter } from "./admin.routes.js";
import { authRouter } from "./auth.routes.js";
import { belajarRouter } from "./belajar.routes.js";
import { guruRouter } from "./guru.routes.js";
import { healthRouter } from "./health.routes.js";
import { kawasanRouter } from "./kawasan.routes.js";
import { permainanRouter, soalRouter } from "./permainan.routes.js";
import { meRouter, percobaanRouter } from "./progres.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/belajar", belajarRouter);
apiRouter.use("/kawasan", kawasanRouter);
apiRouter.use("/permainan", permainanRouter);
apiRouter.use("/soal", soalRouter);
apiRouter.use("/percobaan", percobaanRouter);
apiRouter.use("/me", meRouter);
apiRouter.use("/guru", guruRouter);
apiRouter.use("/admin", adminRouter);
