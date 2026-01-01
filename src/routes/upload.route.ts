import { Router } from "express";
import upload from "@/middleware/upload.middleware";
import { authenticate } from "@/middleware/auth.middleware";
import { addBrand, addCar } from "@/controllers/car.controller";
import { brandValidator } from "@/middleware/validation/car.validation";

const router = Router();

router.post(
  "/add-brand",
  authenticate,
  upload.single("image"),
  brandValidator,
  addBrand
);

router.post(
  "/add-car",
  authenticate,
  upload.array("images", 5),
  addCar
);

export default router;
