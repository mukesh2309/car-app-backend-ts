import { UserRole } from '@prisma/client';
import { Request, Response } from 'express';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        [key: string]: any;
      };
    }
  }
}

export interface IAuthResponse extends Response {
  [key: string]: any;
}

// Request/Response Types
export interface ISignupBody {
  fullName: string;
  email: string;
  password: string;
  country: string;
  phone: string;
  role?: UserRole;
}

export interface ILoginBody {
  email: string;
  password: string;
}

export interface IRefreshTokenBody {
  refreshToken: string;
}

export interface IForgotPasswordBody {
  email: string;
}

export interface IResetPasswordBody {
  token: string;
  password: string;
}

export interface IChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}

export interface IUserRequest<T = any, P = any> extends Request<P, any, T> {
  user?: {
    id: string;
    [key: string]: any;
  };
}

// Service Types
export type EmailVerificationToken = {
  token: string;
  expires: Date;
};

export type SignupData = Omit<ISignupBody, 'role'> & {
  role?: UserRole;
};

export type LoginData = ILoginBody;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
};

export type UserResponse = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  profileImage?: string | null;
  status?: string | null;
  phone?: string | null;
  country?: string | null;
  createdAt: Date;
  updatedAt?: Date | null;
  password?: string;
};

export type RefreshTokenPayload = {
  userId: string;
  email?: string;
  role?: UserRole;
};

export type LoginResponse = AuthTokens & {
  user: UserResponse;
};
