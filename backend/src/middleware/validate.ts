import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

// Validated query data lives here: Express 5 exposes req.query through a
// getter, so the parsed result cannot be written back onto it.
/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  namespace Express {
    interface Request {
      validatedQuery?: unknown;
    }
  }
}

export function validate(schema: ZodType, source: "body" | "query" = "body") {
  return (req: Request, res: Response, next: NextFunction): void => {
    const input = source === "query" ? req.query : req.body;
    const result = schema.safeParse(input);
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "body");
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }
      res.status(400).json({ errors });
      return;
    }
    if (source === "query") {
      req.validatedQuery = result.data;
    } else {
      req.body = result.data;
    }
    next();
  };
}
