import { Response, NextFunction } from 'express';
import { Role } from '../types/enums';
import { AuthenticatedRequest } from '../types';
import { ForbiddenError } from '../utils/errors';

export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError('User context not found'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `User with role '${req.user.role}' is not authorized to access this resource`
        )
      );
    }

    next();
  };
};
