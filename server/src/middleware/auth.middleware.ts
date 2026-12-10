import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.ts";
import { AppError } from "../utils/app-error.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
      };
    }
  }
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError(401, "Authorization token is missing"));
    return;
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    next(new AppError(401, "Authorization token is missing"));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("userId" in decoded) ||
      typeof decoded.userId !== "string"
    ) {
      next(new AppError(401, "Invalid authentication token"));
      return;
    }

    req.user = { userId: decoded.userId };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired authentication token"));
  }
}

export function getAuthenticatedUserId(req: Request): string {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  return req.user.userId;
}
