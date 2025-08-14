import { Request, Response, NextFunction } from 'express';
import { getUserId } from '../utils/userUtils';
import { logger } from '../utils/logger';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
  code?: string;
}

// Custom error class for operational errors
export class OperationalError extends Error implements AppError {
  public statusCode: number;
  public isOperational: boolean;
  public code?: string;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Async error wrapper to catch async errors
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let { statusCode = 500, message } = err;

  // Log error with detailed information
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: getUserId(req),
    timestamp: new Date().toISOString(),
    statusCode: err.statusCode || 500
  });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error: ' + (err as any).message;
  }

  // Mongoose duplicate key error
  if (err.name === 'MongoError' && (err as any).code === 11000) {
    statusCode = 409;
    message = 'Duplicate field value entered';
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Passport authentication errors
  if (err.name === 'AuthenticationError') {
    statusCode = 401;
    message = 'Authentication failed';
  }

  // Rate limiting errors
  if (err.name === 'TooManyRequestsError') {
    statusCode = 429;
    message = 'Too many requests';
  }

  // File upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = 'File upload error: ' + err.message;
  }

  // Network errors
  if (err.name === 'NetworkError' || err.message.includes('ECONNREFUSED')) {
    statusCode = 503;
    message = 'Service temporarily unavailable';
  }

  // Database connection errors
  if (err.message.includes('MongoNetworkError') || err.message.includes('MongooseServerSelectionError')) {
    statusCode = 503;
    message = 'Database connection error';
  }

  // Send error response
  const errorResponse: any = {
    success: false,
    message: message || 'Internal Server Error',
    statusCode,
    timestamp: new Date().toISOString(),
    path: req.url
  };

  // Add error code if available
  if (err.code) {
    errorResponse.code = err.code;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
};

// 404 handler for unmatched routes
export const notFoundHandler = (req: Request, res: Response) => {
  logger.warn(`Route not found: ${req.method} ${req.url}`);
  
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404,
    timestamp: new Date().toISOString(),
    path: req.url
  });
}; 