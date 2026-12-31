import { progresService } from "../services/progres.services.js";

export const progresController = {
  async mulaiPercobaan(req, res, next) {
    try {
      const validated = res.locals.validated;
      const permainanId = Number(validated?.params?.id ?? req.params.id);
      const data = await progresService.mulaiPercobaan(req.auth.sub, permainanId);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  },

  async kirimJawaban(req, res, next) {
    try {
      const validated = res.locals.validated;
      const percobaanId = Number(validated?.params?.id ?? req.params.id);
      const data = await progresService.kirimJawaban(req.auth.sub, percobaanId, req.body);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async selesaiPercobaan(req, res, next) {
    try {
      const validated = res.locals.validated;
      const percobaanId = Number(validated?.params?.id ?? req.params.id);
      const data = await progresService.selesaiPercobaan(req.auth.sub, percobaanId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async catatKunjungan(req, res, next) {
    try {
      const validated = res.locals.validated;
      const kawasanId = Number(validated?.params?.kawasanId ?? req.params.kawasanId);
      const data = await progresService.catatKunjunganKawasan(req.auth.sub, kawasanId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async catatMateri(req, res, next) {
    try {
      const validated = res.locals.validated;
      const materiId = Number(validated?.params?.materiId ?? req.params.materiId);
      const data = await progresService.catatMateriDibaca(req.auth.sub, materiId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },

  async getMyProgres(req, res, next) {
    try {
      const data = await progresService.getProgresSiswa(req.auth.sub);
      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};
