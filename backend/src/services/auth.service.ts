import type { User } from "@prisma/client";
import { hashPassword } from "../lib/password";
import { signToken } from "../lib/jwt";
import { HttpError } from "../middleware/errorHandler";
import { createUser, findUserByEmail } from "../repositories/user.repository";
import type { RegisterInput } from "../schemas/auth.schema";

export type PublicUser = Pick<User, "id" | "name" | "email" | "role">;

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function register(
  input: RegisterInput,
): Promise<{ user: PublicUser; token: string }> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new HttpError(409, "Email already registered");
  }
  const user = await createUser({
    name: input.name,
    email: input.email,
    password: await hashPassword(input.password),
  });
  return { user: toPublicUser(user), token: signToken(user.id, user.role) };
}
