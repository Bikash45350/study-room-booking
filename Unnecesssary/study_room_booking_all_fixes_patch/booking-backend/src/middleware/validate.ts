import fs from "fs";
import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

function uploadedFiles(req: Request): Express.Multer.File[] {
  if (Array.isArray(req.files)) return req.files;
  if (req.files && typeof req.files === "object") {
    return Object.values(req.files).flat();
  }
  return [];
}

function removeInvalidUploads(req: Request): void {
  for (const file of uploadedFiles(req)) {
    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
}

// Shared middleware -- runs after a validator chain. Uploaded files are
// removed when validation fails so invalid room forms do not leave orphaned
// images on disk.
export const validateResult = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    removeInvalidUploads(req);
    res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: "path" in err ? err.path : "unknown",
        message: err.msg,
      })),
    });
    return;
  }

  next();
};
