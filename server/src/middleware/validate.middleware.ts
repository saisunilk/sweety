import type { Request, Response, NextFunction } from "express";
import type { ZodError, ZodSchema } from "zod";

function sendValidationError(res: Response, error: ZodError): void {
  const flattened = error.flatten();

  res.status(400).json({
    success: false,
    message: "Validation failed",
    errors:
      Object.keys(flattened.fieldErrors).length > 0
        ? flattened.fieldErrors
        : { form: flattened.formErrors },
  });
}

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      sendValidationError(res, result.error);
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      sendValidationError(res, result.error);
      return;
    }

    next();
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      sendValidationError(res, result.error);
      return;
    }

    res.locals.query = result.data;
    next();
  };
}
