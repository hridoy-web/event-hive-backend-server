import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError.ts";

// unknown routes to error handler
export const notFound = (_req: Request, res: Response, next: NextFunction): void => {
    next(new ApiError(404, 'Route not found'));
};