import { Request } from 'express';

export const getUserId = (req: Request): string | undefined => {
  return (req.user as any)?._id?.toString();
};

export const getUser = (req: Request): any => {
  return req.user;
};
