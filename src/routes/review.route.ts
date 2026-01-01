import express from "express";
import {
  validationDeleteReview,
  validationReview,
} from "../middleware/validation/review.validation.js";
import {
  addReview,
  deleteReview,
  getReviews,
} from "../controllers/review.controller.js";

const router = express.Router();

router.post("/add", validationReview, addReview);
router.get("/", getReviews);
router.delete("/delete/:id", validationDeleteReview, deleteReview);

export default router;
