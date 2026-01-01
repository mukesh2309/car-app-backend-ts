import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationError } from 'express-validator';

// Interface for validation error response
export interface ValidationErrorResponse {
  success: boolean;
  message?: string;
  errors: Array<{
    field?: string;
    [key: string]: string | undefined;
  }>;
}

/**
 * Generic validate middleware
 * This can be used as the final middleware in an express-validator chain
 */
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const lng = req.lng || res.locals.lng || "en";
  const response: ValidationErrorResponse = {
    success: false,
    message: req.t("validation.common.validationFailed", { lng }),
    errors: errors.array().map((err: ValidationError & { path?: string }) => ({
      field: err.path,
      message: err.msg
    }))
  };

  return res.status(400).json(response);
};
