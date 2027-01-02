import { belajarService } from "../services/belajar.services.js";

export const belajarController = {
  async getAll(_req, res, next) {
    try {
      const data = await belajarService.getBelajarData();
      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};
