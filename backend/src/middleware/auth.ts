import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import { verifyToken } from "../lib/jwt";
import { HttpError } from "./errorHandler";

// Express's documented way to add fields to Request; the no-namespace
// rule is disabled here because module augmentation cannot resolve
// 'express-serve-static-core' under pnpm's strict node_modules.
/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: Role };
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new HttpError(401, "Missing or invalid token"));
    return;
  }
  try {
    const { userId, role } = verifyToken(header.slice("Bearer ".length));
    req.user = { id: userId, role };
    next();
  } catch {
    next(new HttpError(401, "Missing or invalid token"));
  }
}
