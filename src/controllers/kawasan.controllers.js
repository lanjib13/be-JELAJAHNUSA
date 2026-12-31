import { kawasanService } from "../services/kawasan.services.js";

export const kawasanController = {
  async list(_req, res, next) {
    try {
      const data = await kawasanService.listKawasan();
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async listMateri(req, res, next) {
    try {
      const validated = res.locals.validated;
      const slug = String(validated?.params?.slug ?? req.params.slug);
      const kategori = validated?.query?.kategori;

      const data = await kawasanService.listMateriByKawasanSlug(slug, kategori);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};
