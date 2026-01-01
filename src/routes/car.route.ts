import express from 'express';
import { 
  addCarAvailability, 
  getAllCars,
  addBrand,
  addCar 
} from '@/controllers/car.controller';
import { 
  carAvailabilityValidator,
  brandValidator 
} from '@/middleware/validation/car.validation';
import upload from '@/middleware/upload.middleware';

const router = express.Router();

router.get("/", getAllCars);
router.post(
  "/add-availability",
  carAvailabilityValidator,
  addCarAvailability
);

router.post(
  "/add-brand",
  upload.single("image"),
  brandValidator,
  addBrand
);

router.post("/add-car", 
  upload.array("images", 5), 
  addCar
);


export default router;
