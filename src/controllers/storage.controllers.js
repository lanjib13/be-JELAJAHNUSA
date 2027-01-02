import multer from "multer";
import { z } from "zod";
import { deleteImage, storageConstants, uploadImage } from "../services/storage.services.js";
import { AppError } from "../utils/errors.js";

const deleteUploadSchema = z.object({
  path: z.string().trim().min(1, "Path file wajib diisi").max(500),
});

export const uploadSingleMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: storageConstants.MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!storageConstants.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(
        new AppError(
          400,
          "INVALID_FILE_TYPE",
          "Format file harus berupa gambar (JPEG, PNG, WebP, atau SVG)."
        )
      );
      return;
    }
    cb(null, true);
  },
}).single("file");

export const storageController = {
  async upload(req, res, next) {
    try {
      if (!req.file) {
        throw new AppError(400, "FILE_REQUIRED", "File gambar wajib dikirim pada field 'file'.");
      }
      const folder = typeof req.body?.folder === "string" && req.body.folder.trim()
        ? req.body.folder.trim()
        : "uploads";

      const result = await uploadImage({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        contentType: req.file.mimetype,
        folder,
      });

      res.status(201).json({
        path: result.path,
        url: result.publicUrl,
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const { path: filePath } = deleteUploadSchema.parse(req.body);
      await deleteImage(filePath);
      res.json({ message: "File berhasil dihapus dari storage." });
    } catch (error) {
      next(error);
    }
  },
};
