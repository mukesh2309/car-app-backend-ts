import { Response } from 'express';
import { t } from 'i18next';


export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  statusCode: number;
}
export class ResponseService {
  private static getLang(res: Response): string {
    return (res.locals.lng as string) || 'en';
  }

  static success<T>(
    res: Response,
    messageKey: string,
    data: T | null = null,
    statusCode: number = 200
  ): Response<ApiResponse<T>> {
    const lng = this.getLang(res);

    const response: ApiResponse<T> = {
      success: true,
      message: t(messageKey, { lng }),
      statusCode,
    };

    if (data !== null) {
      response.data = data;
    }

    return res.status(statusCode).json(response);
  }

  static error<T = null>(
    res: Response,
    messageKey: string,
    statusCode: number = 500,
    error?: any
  ): Response<ApiResponse<T>> {
    const lng = this.getLang(res);

    const response: ApiResponse<T> = {
      success: false,
      message: t(messageKey, { lng }),
      statusCode,
    } as ApiResponse<T>;

    if (process.env.NODE_ENV === 'development' && error) {
      (response as any).error =
        error instanceof Error ? t(error.message, { lng }) : String(error);
    }

    return res.status(statusCode).json(response);
  }

  static validationError(
    res: Response,
    messageKey: string = 'errors.validation',
    errors: any[] = []
  ): Response<ApiResponse<{ errors: any[] }>> {
    const lng = this.getLang(res);

    return res.status(400).json({
      success: false,
      message: t(messageKey, { lng }),
      errors,
      statusCode: 400,
    });
  }

  static unauthorized<T = null>(
    res: Response,
    messageKey: string = 'errors.unauthorized'
  ): Response<ApiResponse<T>> {
    return this.error<T>(res, messageKey, 401);
  }

  static forbidden(
    res: Response,
    messageKey: string = 'errors.forbidden'
  ): Response<ApiResponse<null>> {
    return this.error(res, messageKey, 403);
  }

  static notFound(
    res: Response,
    messageKey: string = 'errors.notFound'
  ): Response<ApiResponse<null>> {
    return this.error(res, messageKey, 404);
  }

  static conflict(
    res: Response,
    messageKey: string = 'errors.conflict'
  ): Response<ApiResponse<null>> {
    return this.error(res, messageKey, 409);
  }

  static tooManyRequests(
    res: Response,
    messageKey: string = 'errors.tooManyRequests'
  ): Response<ApiResponse<null>> {
    return this.error(res, messageKey, 429);
  }
}
