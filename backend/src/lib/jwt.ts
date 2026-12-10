import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { env } from "../config/env";

export interface JwtPayload {
  userId: string;
  role: Role;
}

export function signToken(userId: string, role: Role): string {
  return jwt.sign({ userId, role } satisfies JwtPayload, env.jwtSecret, {
    expiresIn: "1d",
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}
