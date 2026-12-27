import { Request, Response, NextFunction } from 'express';

// Klasa do obsługi błędów
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Middleware do obsługi błędów
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  let statusCode = err?.statusCode || 500;
  let message = err?.message;

  if (err?.name === 'ValidationError') {
    statusCode = 400;
  } else if (err?.code === 11000) {
    statusCode = 400;
    message = 'Rekord o takich danych już istnieje';
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Nieprawidłowy format JSON';
  }

  // Szczegóły błędów serwera zostają w logu
  if (statusCode >= 500) {
    console.error(err);
    message = 'Wewnętrzny błąd serwera';
  }

  res.status(statusCode).json({ status: 'error', message });
}; 