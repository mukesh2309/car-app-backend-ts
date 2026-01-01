import express from "express";
import {
  signupController,
  loginController,
  verifyEmailController,
  resendVerificationEmailController,
  logoutController,
  getCurrentUserController,
  changePasswordController,
  resetPasswordController,
  forgotPasswordController,
  refreshTokenController,
} from "@/controllers/auth.controller";
import {
  validateChangePassword,
  validateForgotPassword,
  validateLogin,
  validateRefreshToken,
  validateResetPassword,
  validateSignup,
} from "@/middleware/validation/auth.validation";
import { authenticate } from "@/middleware/auth.middleware";
const router = express.Router();

router.post("/signup", validateSignup, signupController);
router.post("/signin", validateLogin, loginController);

router.post("/refresh-token", validateRefreshToken, refreshTokenController);
router.post("/forgot-password", validateForgotPassword, forgotPasswordController);

router.post("/reset-password", validateResetPassword, resetPasswordController);
router.get("/verify-email/:token", verifyEmailController);
router.post("/resend-verification", resendVerificationEmailController);

// Protected routes (require authentication)
router.use(authenticate); // All routes below this will require authentication
router.post("/logout", logoutController);
router.post("/change-password", validateChangePassword, changePasswordController);
router.get("/me", getCurrentUserController);


export default router;