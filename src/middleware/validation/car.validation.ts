import { body, ValidationChain } from "express-validator";
import { validate } from "@/utils/validation.utils";

// Brand validation
export const brandValidator: ValidationChain[] = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage((_, { req }) => req.t("validation.brand.name.required"))
    .isLength({ min: 2, max: 50 })
    .withMessage((_, { req }) => req.t("validation.brand.name.length")),
  validate as any
];

// Car availability validation
export const carAvailabilityValidator: ValidationChain[] = [
  body("carId")
    .isUUID()
    .withMessage((_, { req }) => req.t("validation.car.id.invalid")),
  body("startDate")
    .isISO8601()
    .toDate()
    .withMessage((_, { req }) => req.t("validation.car.startDate.invalid")),
  body("endDate")
    .isISO8601()
    .toDate()
    .withMessage((_, { req }) => req.t("validation.car.endDate.invalid")),
  body("startDate").custom((value, { req }) => {
    if (new Date(value) > new Date(req.body.endDate)) {
      throw new Error("validation.car.dates.invalidOrder");
    }
    return true;
  }),
  validate as any
];

// Add car validation
export const addCarValidator: ValidationChain[] = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage((_, { req }) => req.t("validation.car.name.required")),
  body("brandId")
    .isUUID()
    .withMessage((_, { req }) => req.t("validation.brand.id.invalid")),
  body("locationId")
    .isUUID()
    .withMessage((_, { req }) => req.t("validation.location.id.invalid")),
  body("price")
    .isNumeric()
    .withMessage((_, { req }) => req.t("validation.car.price.invalid")),
  validate as any
];