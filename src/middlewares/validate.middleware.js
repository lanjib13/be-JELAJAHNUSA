/**
 * Validasi payload dengan Zod.
 * Catatan Express 5: req.query bersifat read-only getter, sehingga hasil validasi
 * params dan query disimpan di res.locals.validated (tidak menimpa req.query).
 */
export function validate(schemas) {
  return (req, res, next) => {
    try {
      const validated = res.locals.validated ?? {};

      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.params) {
        validated.params = schemas.params.parse(req.params);
      }
      if (schemas.query) {
        validated.query = schemas.query.parse(req.query);
      }

      res.locals.validated = validated;
      next();
    } catch (error) {
      next(error);
    }
  };
}
