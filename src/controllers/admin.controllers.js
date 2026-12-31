import { adminService } from "../services/admin.services.js";

function readId(req, res) {
  const validated = res.locals.validated;
  return Number(validated?.params?.id ?? req.params.id);
}

export const adminController = {
  // === GURU ===
  async listGuru(_req, res, next) {
    try {
      res.json(await adminService.listGuru());
    } catch (error) {
      next(error);
    }
  },
  async createGuru(req, res, next) {
    try {
      res.status(201).json(await adminService.createGuru(req.body));
    } catch (error) {
      next(error);
    }
  },
  async updateGuru(req, res, next) {
    try {
      res.json(await adminService.updateGuru(readId(req, res), req.body));
    } catch (error) {
      next(error);
    }
  },
  async deleteGuru(req, res, next) {
    try {
      res.json(await adminService.deleteGuru(readId(req, res)));
    } catch (error) {
      next(error);
    }
  },

  // === MATERI ===
  async listMateri(_req, res, next) {
    try {
      const filters = res.locals.validated?.query ?? {};
      res.json(await adminService.listMateri(filters));
    } catch (error) {
      next(error);
    }
  },
  async createMateri(req, res, next) {
    try {
      res.status(201).json(await adminService.createMateri(req.body));
    } catch (error) {
      next(error);
    }
  },
  async updateMateri(req, res, next) {
    try {
      res.json(await adminService.updateMateri(readId(req, res), req.body));
    } catch (error) {
      next(error);
    }
  },
  async deleteMateri(req, res, next) {
    try {
      res.json(await adminService.deleteMateri(readId(req, res)));
    } catch (error) {
      next(error);
    }
  },

  // === PERMAINAN ===
  async listPermainan(_req, res, next) {
    try {
      const filters = res.locals.validated?.query ?? {};
      res.json(await adminService.listPermainan(filters));
    } catch (error) {
      next(error);
    }
  },
  async createPermainan(req, res, next) {
    try {
      res.status(201).json(await adminService.createPermainan(req.body));
    } catch (error) {
      next(error);
    }
  },
  async updatePermainan(req, res, next) {
    try {
      res.json(await adminService.updatePermainan(readId(req, res), req.body));
    } catch (error) {
      next(error);
    }
  },
  async deletePermainan(req, res, next) {
    try {
      res.json(await adminService.deletePermainan(readId(req, res)));
    } catch (error) {
      next(error);
    }
  },

  // === SOAL ===
  async listSoal(_req, res, next) {
    try {
      const filters = res.locals.validated?.query ?? {};
      res.json(await adminService.listSoal(filters));
    } catch (error) {
      next(error);
    }
  },
  async createSoal(req, res, next) {
    try {
      res.status(201).json(await adminService.createSoal(req.body));
    } catch (error) {
      next(error);
    }
  },
  async updateSoal(req, res, next) {
    try {
      res.json(await adminService.updateSoal(readId(req, res), req.body));
    } catch (error) {
      next(error);
    }
  },
  async deleteSoal(req, res, next) {
    try {
      res.json(await adminService.deleteSoal(readId(req, res)));
    } catch (error) {
      next(error);
    }
  },
};
