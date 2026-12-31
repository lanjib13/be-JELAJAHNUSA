import { permainanService } from "../services/permainan.services.js";

export const permainanController = {
  async list(_req, res, next) {
    try {
      const validated = res.locals.validated;
      const jenis = validated?.query?.jenis;
      const kawasanId = validated?.query?.kawasanId;

      const data = await permainanService.listPermainan({ jenis, kawasanId });
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async listSoal(req, res, next) {
    try {
      const validated = res.locals.validated;
      const id = Number(validated?.params?.id ?? req.params.id);

      const data = await permainanService.listSoal(id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async cekJawaban(req, res, next) {
    try {
      const validated = res.locals.validated;
      const soalId = Number(validated?.params?.id ?? req.params.id);
      const { opsiId } = req.body;

      const data = await permainanService.cekJawabanTamu(soalId, opsiId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};
