import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: any;
}

export class ResponseUtil {
  static success<T>(res: Response, data?: T, message: string = 'Success', statusCode: number = 200, meta?: any): void {
    const response: ApiResponse<T> = {
      success: true,
      message,
      data,
      meta
    };
    res.status(statusCode).json(response);
  }

  static error(res: Response, message: string = 'Error', statusCode: number = 500, error?: any): void {
    const response: ApiResponse = {
      success: false,
      message,
      error: error?.message || error
    };
    res.status(statusCode).json(response);
  }

  static created<T>(res: Response, data?: T, message: string = 'Created successfully'): void {
    this.success(res, data, message, 201);
  }

  static notFound(res: Response, message: string = 'Resource not found'): void {
    this.error(res, message, 404);
  }

  static badRequest(res: Response, message: string = 'Bad request', error?: any): void {
    this.error(res, message, 400, error);
  }

  static unauthorized(res: Response, message: string = 'Unauthorized'): void {
    this.error(res, message, 401);
  }

  static forbidden(res: Response, message: string = 'Forbidden'): void {
    this.error(res, message, 403);
  }

  static validationError(res: Response, message: string = 'Validation error', errors?: any): void {
    const response: ApiResponse = {
      success: false,
      message,
      error: errors
    };
    res.status(400).json(response);
  }
} 