import type { NextFunction, Request, Response } from "express";
import { HttpError } from "./errorHandler";

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== "ADMIN") {
    next(new HttpError(403, "Admin access required"));
    return;
  }
  next();
}
