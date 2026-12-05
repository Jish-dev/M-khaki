import type {
  Request,
  Response,
  NextFunction,
} from "express";

interface AppError extends Error {
  statusCode?: number;
  status?: number;
}

export const notFound = (
  req: Request,
  res: Response
): void => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestedStatus =
    err.statusCode || err.status || 500;

  const statusCode =
    requestedStatus >= 400 && requestedStatus <= 599
      ? requestedStatus
      : 500;

  console.error(err.message);

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 &&
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Something went wrong",

    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};