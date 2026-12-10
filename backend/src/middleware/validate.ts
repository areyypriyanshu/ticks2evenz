import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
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
    req.body = result.data;
    next();
  };
}
