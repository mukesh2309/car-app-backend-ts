import express from "express";
import { authenticate } from "@/middleware/auth.middleware";
import {
  addBooking,
  addBookingPayment,
} from "@/controllers/booking.controller";
import {
  addBookingValidation,
  addPaymentValidation,
} from "@/middleware/validation/booking.validation";

const router = express.Router();

router.post("/add", addBookingValidation, addBooking);
router.post("/payment", addPaymentValidation, addBookingPayment);

export default router;
