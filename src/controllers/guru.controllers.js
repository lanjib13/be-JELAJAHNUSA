import { guruService } from "../services/guru.services.js";

export const guruController = {
  async listKelas(req, res, next) {
    try {
      const data = await guruService.listKelas(req.auth.sub);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async createKelas(req, res, next) {
    try {
      const data = await guruService.createKelas(req.auth.sub, req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  },

  async listSiswaByKelas(req, res, next) {
    try {
      const validated = res.locals.validated;
      const kelasId = Number(validated?.params?.id ?? req.params.id);
      const data = await guruService.listSiswaByKelas(req.auth.sub, kelasId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async createSiswa(req, res, next) {
    try {
      const validated = res.locals.validated;
      const kelasId = Number(validated?.params?.id ?? req.params.id);
      const data = await guruService.createSiswa(req.auth.sub, kelasId, req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  },

  async updateSiswa(req, res, next) {
    try {
      const validated = res.locals.validated;
      const siswaId = Number(validated?.params?.id ?? req.params.id);
      const data = await guruService.updateSiswa(req.auth.sub, siswaId, req.body);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async deleteSiswa(req, res, next) {
    try {
      const validated = res.locals.validated;
      const siswaId = Number(validated?.params?.id ?? req.params.id);
      const data = await guruService.deleteSiswa(req.auth.sub, siswaId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async getSiswaProgres(req, res, next) {
    try {
      const validated = res.locals.validated;
      const siswaId = Number(validated?.params?.id ?? req.params.id);
      const data = await guruService.getSiswaProgres(req.auth.sub, siswaId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};
