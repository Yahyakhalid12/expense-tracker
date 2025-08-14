import { Request, Response, NextFunction } from 'express';

export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = schema.validate(req.body);
      if (error) {
        return res.status(400).json({
          message: 'Validation error',
          details: error.details.map((detail: any) => detail.message)
        });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Common validation schemas
export const expenseSchema = {
  amount: (value: number) => {
    if (!value || value <= 0) {
      throw new Error('Amount must be a positive number');
    }
    return value;
  },
  category: (value: string) => {
    if (!value || value.trim().length === 0) {
      throw new Error('Category is required');
    }
    return value.trim();
  },
  description: (value: string) => {
    if (!value || value.trim().length === 0) {
      throw new Error('Description is required');
    }
    return value.trim();
  },
  date: (value: string | Date) => {
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date format');
    }
    return date;
  }
}; 