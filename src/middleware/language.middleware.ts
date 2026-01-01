import i18next from 'i18next';
import { SupportedLanguage, supportedLngs } from '@/locales';
import { Request, Response, NextFunction } from 'express';

export const languageMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const acceptLanguage = req.headers["accept-language"] ?? "en";

  const lang = acceptLanguage
    .toString()
    .split(",")[0]
    .split("-")[0]
    .toLowerCase();

  const resolvedLng = supportedLngs.includes(lang as SupportedLanguage)
    ? lang
    : "en";

  // Store language
  res.locals.lng = resolvedLng;
  req.lng = resolvedLng; 

  // Create request-scoped translator
  const t = (key: string, options: Record<string, unknown> = {}): string =>
    i18next.t(key, {
      lng: resolvedLng,
      ...options
    });
  // Attach to request & response
  req.t = t;
  res.locals.t = t;
  // Set response header
  res.setHeader("Content-Language", resolvedLng);

  next();
};