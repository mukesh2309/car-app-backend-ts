import { Request, Response, NextFunction } from 'express';
import { body, param, ValidationChain } from 'express-validator';
import { validate } from '@/utils/validation.utils';

type ValidationChainOrHandler = ValidationChain | ((req: Request, res: Response, next: NextFunction) => Response | void);

// Common validation patterns
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
export const INDIAN_PHONE_REGEX = /^(?:(?:\+|0{0,2})91(\s*[\-]\s*)?|[0]?)?[6789]\d{9}$/;

/**
 * Signup validation
 */
export const validateSignup: ValidationChainOrHandler[] = [
    // Full Name
    body("fullName")
      .trim()
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.fullName.required"))
      .isLength({ min: 2, max: 50 })
      .withMessage((_, { req }) => req.t("validation.fullName.length"))
      .matches(/^[a-zA-Z\s'-]+$/)
      .withMessage((_, { req }) =>
        req.t("validation.fullName.invalidCharacters")
      ),

    // Email
    body("email")
      .trim()
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.email.required"))
      .isEmail()
      .withMessage((_, { req }) => req.t("validation.email.invalid"))
      .normalizeEmail(),

    // Password
    body("password")
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.password.required"))
      .isLength({ min: PASSWORD_MIN_LENGTH })
      .withMessage((_, { req }) =>
        req.t("validation.password.minLength", { min: PASSWORD_MIN_LENGTH })
      )
      .matches(PASSWORD_REGEX)
      .withMessage((_, { req }) => req.t("validation.password.strength")),

    // Country
    body("country")
      .trim()
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.country.required"))
      .isString()
      .withMessage((_, { req }) => req.t("validation.country.string"))
      .isLength({ min: 2, max: 56 })
      .withMessage((_, { req }) => req.t("validation.country.length")),

    // Phone
    body("phone")
      .trim()
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.phone.required"))
      .matches(INDIAN_PHONE_REGEX)
      .withMessage((_, { req }) =>
        req.t("validation.phone.invalidIndian")
      ),

    // Role
    body("role")
      .optional()
      .isIn(["USER", "VENDOR", "ADMIN"])
      .withMessage((_, { req }) => req.t("validation.role.invalid"))
      .toUpperCase(),

    validate
  ];

/**
 * Login validation
 */
export const validateLogin: ValidationChainOrHandler[] = [
    body("email")
      .trim()
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.email.required"))
      .isEmail()
      .withMessage((_, { req }) => req.t("validation.email.invalid"))
      .normalizeEmail(),

    body("password")
      .notEmpty()
      .withMessage((_, { req }) => req.t("validation.password.required")),

    validate
  ];

/**
 * Refresh token validation
 */
export const validateRefreshToken: ValidationChain[] = [
  body("refreshToken")
    .notEmpty()
    .withMessage((_, { req }) =>
      req.t("validation.token.refreshRequired")
    )
    .isJWT()
    .withMessage((_, { req }) =>
      req.t("validation.token.refreshInvalid")
    ),
  validate as any
];

/**
 * Forgot password validation
 */
export const validateForgotPassword: ValidationChain[] = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage((_, { req }) => req.t("validation.email.required"))
    .isEmail()
    .withMessage((_, { req }) => req.t("validation.email.invalid"))
    .normalizeEmail(),
  validate as any
];

/**
 * Reset password validation
 */
export const validateResetPassword: ValidationChain[] = [
  body("token")
    .notEmpty()
    .withMessage((_, { req }) =>
      req.t("validation.token.resetRequired")
    ),

  body("password")
    .notEmpty()
    .withMessage((_, { req }) => req.t("validation.password.required"))
    .isLength({ min: PASSWORD_MIN_LENGTH })
    .withMessage((_, { req }) =>
      req.t("validation.password.minLength", { min: PASSWORD_MIN_LENGTH })
    )
    .matches(PASSWORD_REGEX)
    .withMessage((_, { req }) => req.t("validation.password.strength")),

  validate as any
];

/**
 * Change password validation
 */
export const validateChangePassword: ValidationChain[] = [
  body("currentPassword")
    .notEmpty()
    .withMessage((_, { req }) =>
      req.t("validation.password.currentRequired")
    ),

  body("newPassword")
    .notEmpty()
    .withMessage((_, { req }) =>
      req.t("validation.password.newRequired")
    )
    .isLength({ min: PASSWORD_MIN_LENGTH })
    .withMessage((_, { req }) =>
      req.t("validation.password.minLength", { min: PASSWORD_MIN_LENGTH })
    )
    .matches(PASSWORD_REGEX)
    .withMessage((_, { req }) =>
      req.t("validation.password.strength")
    )
    .custom((value: string, { req }) => {
      const currentPassword = req.body?.currentPassword;
      if (currentPassword && value === currentPassword) {
        throw new Error(req.t("validation.password.sameAsOld"));
      }
      return true;
    }),

  validate as any
];

/**
 * Verify email validation
 */
export const verifyEmailValidator: ValidationChain[] = [
  param("token")
    .notEmpty()
    .withMessage((_, { req }) =>
      req.t("validation.token.verificationRequired")
    )
    .isJWT()
    .withMessage((_, { req }) =>
      req.t("validation.token.verificationInvalid")
    ),
  validate as any
];

/**
 * Resend verification email validation
 */
export const resendVerificationValidator: ValidationChain[] = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage((_, { req }) => req.t("validation.email.required"))
    .isEmail()
    .withMessage((_, { req }) => req.t("validation.email.invalid"))
    .normalizeEmail(),
  validate as any
];
