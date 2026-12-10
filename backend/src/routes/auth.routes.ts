import { Router } from "express";
import { registerHandler } from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import { registerSchema } from "../schemas/auth.schema";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), registerHandler);
