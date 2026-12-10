import path from "node:path";
import dotenv from "dotenv";

// Load backend/.env no matter which directory the process starts in.
// dotenv never overrides variables already set, so test env (Vitest)
// and shell-provided values always win over the file.
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

export const env = {
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  port: Number(process.env.PORT ?? 3000),
};
