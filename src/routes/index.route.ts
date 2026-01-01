import express from "express";
import authRoutes from "@/routes/auth.route";
import { authenticate } from "@/middleware/auth.middleware";
import carRoutes from "@/routes/car.route";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/cars", authenticate, carRoutes);
// router.use("/upload", authenticate, uploadRoutes);
// router.use("/reviews", authenticate, reviewRoutes);
// router.use("/booking", authenticate, bookingRoutes);
// router.use("/messages", authenticate, messageRoutes);

// // get api
// router.get("/user", authenticate, getUser);

// router.get("/search", authenticate, searchCars);

// // post api
// router.post("/create-location", authenticate, validateLocation, createLocation);

export default router;
