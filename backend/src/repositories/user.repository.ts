import type { Prisma, PrismaClient, User } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { PrismaTx } from "../lib/prisma";

type Db = PrismaClient | PrismaTx;

export function findUserByEmail(email: string, tx?: PrismaTx): Promise<User | null> {
  const db: Db = tx ?? prisma;
  return db.user.findUnique({ where: { email } });
}

export function createUser(
  data: Prisma.UserCreateInput,
  tx?: PrismaTx,
): Promise<User> {
  const db: Db = tx ?? prisma;
  return db.user.create({ data });
}
