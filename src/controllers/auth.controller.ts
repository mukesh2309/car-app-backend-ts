// Using UserResponse type from auth.types instead of Prisma's user type
import { 
  changePasswordService, 
  forgotPasswordService, 
  getCurrentUserService, 
  loginService, 
  logoutService, 
  refreshTokenService, 
  resendVerificationEmailService, 
  resetPasswordService, 
  signupService, 
  verifyEmailService 
} from "@/services/auth.service";
import { sendEmail } from "@/services/email.service";
import { ResponseService, type ApiResponse } from "@/services/response.service";
import { emailTemplates } from "@/utils/emailTemplates";
import { getRoundedExpiryTime } from "@/utils/time";
import {
  IAuthResponse,
  ISignupBody,
  ILoginBody,
  IRefreshTokenBody,
  IForgotPasswordBody,
  IResetPasswordBody,
  IChangePasswordBody,
  IUserRequest,
  AuthTokens,
  UserResponse,
  LoginResponse
} from "../types/auth.types";
import { Response } from 'express';

export const signupController = async (
  req: IUserRequest<ISignupBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<LoginResponse>>> => {
  try {
    const user = await signupService(req.body);
    return ResponseService.success(res, 'login.registered', user, 201);
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.invalidCredentials', 401, error);
  }
};

export const loginController = async (
  req: IUserRequest<ILoginBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<LoginResponse>>> => {
  try {
    const { email, password } = req.body;
    const result = await loginService({ email, password });
    
    // Remove password from the user object in the response if it exists
    if (result.user && 'password' in result.user) {
      const { password: _, ...userWithoutPassword } = result.user;
      result.user = userWithoutPassword as UserResponse;
    }
    
    return ResponseService.success<LoginResponse>(res, 'login.successful', result);
  } catch (error) {
    return ResponseService.error(
      res, 
      error instanceof Error ? error.message : 'login.invalidCredentials', 
      401, 
      error
    );
  }
};

export const logoutController = async (
  req: IUserRequest<IRefreshTokenBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<{}>>> => {
  try {
    const { refreshToken } = req.body;
    if (!req.user) {
      return ResponseService.unauthorized(res, 'login.notAuthenticated');
    }
    await logoutService(refreshToken, req.user.id);
    return ResponseService.success(res, 'login.successfulLogout', {});
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToLogout', 400, error);
  }
};

export const refreshTokenController = async (
  req: IUserRequest<IRefreshTokenBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<AuthTokens>>> => {
  try {
    const { refreshToken } = req.body;
    const tokens = await refreshTokenService(refreshToken);
    return ResponseService.success(res, 'login.tokenRefreshed', tokens);
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToRefreshToken', 401, error);
  }
};

export const forgotPasswordController = async (
  req: IUserRequest<IForgotPasswordBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<{ email: string }>>> => {
  try {
    const { email } = req.body;
    const user = await forgotPasswordService(email);
    // Send password reset email
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${user.resetToken}`;
    const emailSent = await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: emailTemplates.passwordResetEmail(
        user.fullName || 'User',
        resetUrl,
        user.resetTokenExpires ? getRoundedExpiryTime(user.resetTokenExpires) : '24 hours'
      ).html
    });

    if (!emailSent) {
      console.error('Failed to send password reset email');
      return ResponseService.error(res, 'Failed to send password reset email', 500);
    }

    return ResponseService.success(res, 'login.passwordResetEmailSent', { email: user.email });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'login.failedToProcessForgotPassword';
    return ResponseService.error(res, errorMessage, 400);
  }
};

export const resetPasswordController = async (
  req: IUserRequest<IResetPasswordBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<{}>>> => {
  try {
    const { token, password } = req.body;
    await resetPasswordService(token, password);
    return ResponseService.success(res, 'login.successfulPasswordReset', {});
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToResetPassword', 400, error);
  }
};

export const verifyEmailController = async (
  req: IUserRequest<{}, { token: string }>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<{}>>> => {
  try {
    const { token } = req.params;
    await verifyEmailService(token);
    return ResponseService.success(res, 'login.emailVerified', {});
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToVerifyEmail', 400, error);
  }
};

export const resendVerificationEmailController = async (
  req: IUserRequest<IForgotPasswordBody>, 
  res: IAuthResponse
): Promise<Response<ApiResponse<{ email: string }>>> => {
  try {
    const { email } = req.body;
    await resendVerificationEmailService(email);
    return ResponseService.success(res, 'login.verificationEmailResent', { email });
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToResendVerificationEmail', 400, error);
  }
};

export const changePasswordController = async (
  req: IUserRequest<IChangePasswordBody>,
  res: IAuthResponse
): Promise<Response<ApiResponse<null>>> => {
  try {
    if (!req.user) {
      return ResponseService.unauthorized(res, 'login.notAuthenticated');
    }
    
    const { currentPassword, newPassword } = req.body;
    await changePasswordService(req.user.id, currentPassword, newPassword);
    return ResponseService.success(res, 'login.successfulPasswordChange', null);
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToChangePassword', 400, error);
  }
};

export const getCurrentUserController = async (
  req: IUserRequest, 
  res: IAuthResponse
): Promise<Response<ApiResponse<UserResponse>>> => {
  try {
    if (!req.user) {
      return ResponseService.unauthorized(res, 'login.notAuthenticated');
    }
    const user = await getCurrentUserService(req.user.id);
    return ResponseService.success<UserResponse>(res, 'login.userRetrieved', user);
  } catch (error) {
    return ResponseService.error(res, error instanceof Error ? error.message : 'login.failedToGetUser', 401, error);
  }
};
