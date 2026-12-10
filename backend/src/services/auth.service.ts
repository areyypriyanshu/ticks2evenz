import type { User } from "@prisma/client";
import { comparePassword, hashPassword } from "../lib/password";
import { signToken } from "../lib/jwt";
import { HttpError } from "../middleware/errorHandler";
import { createUser, findUserByEmail } from "../repositories/user.repository";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema";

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

export async function login(
  input: LoginInput,
): Promise<{ user: PublicUser; token: string }> {
  // One generic message for both cases: never hint which field was wrong.
  const user = await findUserByEmail(input.email);
  if (!user || !(await comparePassword(input.password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }
  return { user: toPublicUser(user), token: signToken(user.id, user.role) };
}
