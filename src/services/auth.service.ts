import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma, UserRole } from '@/lib/prisma';
import { AuthTokens, EmailVerificationToken, LoginData, LoginResponse, SignupData, UserResponse } from '@/types/auth.types';
import { getRoundedExpiryTime } from '@/utils/time';
import { sendVerificationEmail } from '@/services/email.service';


// Utility function to generate email verification token
const generateEmailVerificationToken = (): EmailVerificationToken => {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date();
  expires.setHours(expires.getHours() + 24); // Token expires in 24 hours
  return { token, expires };
};

/**
 * Creates a new user in the system
 */
export const signupService = async ({
  fullName,
  email,
  password,
  country,
  role = 'USER',
  phone,
}: SignupData): Promise<LoginResponse> => {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    const normalizedFullName = fullName.trim();
    const normalizedCountry = country.trim();
    const normalizedRole = (role || 'USER').trim().toUpperCase() as UserRole;

    // Check if user exists
    const [existingUser, existingPhone] = await Promise.all([
      prisma.user.findUnique({ where: { email: normalizedEmail } }),
      prisma.user.findFirst({ where: { phone: normalizedPhone } })
    ]);

    if (existingUser) throw new Error('login.emailAlreadyExists');
    if (existingPhone) throw new Error('login.phoneAlreadyExists');

    // Validate role
    const validRoles: UserRole[] = ['USER', 'VENDOR', 'ADMIN'];
    if (!validRoles.includes(normalizedRole)) {
      throw new Error('login.invalidRole');
    }

    const originalPassword = password; // Store the original password before hashing
    const hashedPassword = await bcrypt.hash(password, 12);
    const { token, expires } = generateEmailVerificationToken();

    // Create user in a transaction
    const user = await prisma.$transaction(async (tx) => {
      return await tx.user.create({
        data: {
          fullName: normalizedFullName,
          email: normalizedEmail,
          password: hashedPassword,
          country: normalizedCountry,
          role: normalizedRole,
          phone: normalizedPhone,
          emailVerificationToken: token,
          emailVerificationExpires: expires,
          isEmailVerified: false,
        },
      });
    });

    if (user) {
      await sendVerificationEmail(
        user.email,
        user.emailVerificationToken!,
        user.fullName,
          getRoundedExpiryTime(user.emailVerificationExpires!)
      );
    }

    // Return login response using the original password
    return await loginService({ email: normalizedEmail, password: originalPassword });
  } catch (error: any) {
    if (error.code === 'P2002') {
      throw new Error('login.aUserExists');
    }
    throw error;
  }
};

export const loginService = async ({ email, password }: LoginData): Promise<LoginResponse> => {
  const normalizedEmail = email?.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail }
  });

  if (!user) {
    throw new Error('login.noAccountFound');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('login.incorrectPassword');
  }

  // Generate tokens
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET' + 'login.isNotDefinedInEnv');
  }

  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { 
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '30m',
      algorithm: 'HS256'
    } as jwt.SignOptions
  );

  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET' + 'login.isNotDefinedInEnv');
  }

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '14d',
      algorithm: 'HS256'
    } as jwt.SignOptions
  );

  // Save refresh token to database
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id
    }
  });

  // Remove sensitive data before returning
  const { password: _, ...userInfo } = user;

  const userResponse: UserResponse = {
    id: userInfo.id,
    fullName: userInfo.fullName,
    email: userInfo.email,
    role: userInfo.role,
    isEmailVerified: userInfo.isEmailVerified || false,
    profileImage: userInfo.profileImage,
    status: userInfo.status || 'ACTIVE',
    phone: userInfo.phone,
    country: userInfo.country,
    createdAt: userInfo.createdAt,
    updatedAt: userInfo.updatedAt
  };

  return {
    user: userResponse,
    accessToken,
    refreshToken,
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '30m'
  };
};

// Refresh token service
export const refreshTokenService = async (refreshToken: string): Promise<AuthTokens> => {
  // Find the token in database
  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true }
  });

  // Check if token exists and is not expired (7 days from creation)
  const tokenAge = Date.now() - new Date(tokenRecord?.createdAt || 0).getTime();
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

  if (!tokenRecord || tokenAge > maxAge) {
    // Clean up expired token
    if (tokenRecord) {
      await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
    }
    throw new Error('login.invalidOrExpiredRefreshToken')
  }

  // Generate new tokens
  const newAccessToken = jwt.sign(
    {
      id: tokenRecord.user.id,
      email: tokenRecord.user.email,
      role: tokenRecord.user.role
    },
    process.env.JWT_SECRET!,
    { 
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY ? 
        (isNaN(Number(process.env.ACCESS_TOKEN_EXPIRY)) ? 
          process.env.ACCESS_TOKEN_EXPIRY : 
          Number(process.env.ACCESS_TOKEN_EXPIRY)) : 
        '30m' 
    } as jwt.SignOptions
  );

  const newrefreshToken = jwt.sign(
    { id: tokenRecord.user.id },
    process.env.JWT_REFRESH_SECRET!,
    { 
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY ? 
        (isNaN(Number(process.env.REFRESH_TOKEN_EXPIRY)) ? 
          process.env.REFRESH_TOKEN_EXPIRY : 
          Number(process.env.REFRESH_TOKEN_EXPIRY)) : 
        '14d' 
    } as jwt.SignOptions
  );

  // Update refresh token in database
  await prisma.$transaction([
    prisma.refreshToken.delete({ where: { id: tokenRecord.id } }),
    prisma.refreshToken.create({
      data: {
        token: newrefreshToken,
        userId: tokenRecord.user.id
      }
    })
  ]);

  return {
    accessToken: newAccessToken,
    refreshToken: newrefreshToken,
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '30m'
  };
};

// Forgot password service
export const forgotPasswordService = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new Error('login.noAccountFound');
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken,
      resetTokenExpires
    }
  });

  return {
    resetToken,
    resetTokenExpires,
    email: user.email,
    fullName: user.fullName,
  };
};

// Reset password service
export const resetPasswordService = async (token: string, newPassword: string): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpires: { gt: new Date() }
    }
  });

  if (!user) {
    throw new Error('login.invalidOrExpiredRefreshToken');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null
    }
  });

  return true;
};

// Verify email service
export const verifyEmailService = async (token: string): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      emailVerificationToken: token,
      emailVerificationExpires: { gt: new Date() }
    }
  });

  if (!user) {
    throw new Error('login.invalidOrExpiredRefreshToken');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null
    }
  });

  return true;
};

// Resend verification email service
export const resendVerificationEmailService = async (email: string): Promise<boolean> => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new Error('login.noAccountFound');
  }

  if (user.isEmailVerified) {
    throw new Error('login.emailIsVerified');
  }

  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires
    }
  });

  const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
  // await sendEmail({
  //   to: user.email,
  //   subject: 'login.verifyYourEmail',
  //   html: `common.click <a href="${verificationUrl}">common.here</a> login.verifyYourEmail`
  // });

  return true;
};

// Change password service
export const changePasswordService = async (
  userId: string, 
  currentPassword: string, 
  newPassword: string
): Promise<boolean> => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new Error('login.userNotFound');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new Error('login.currentPasswordIncorrect');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  return true;
};

// Get current user service
export const getCurrentUserService = async (userId: string): Promise<UserResponse> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      country: true,
      role: true,
      isEmailVerified: true,
      profileImage: true,
      status: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user) {
    throw new Error('login.userNotFound');
  }

  return {
    ...user,
    isEmailVerified: user.isEmailVerified || false,
    status: user.status || 'ACTIVE'
  };
};

/**
 * Logout service - invalidates the refresh token
 */
export const logoutService = async (refreshToken: string, userId: string): Promise<{ success: boolean }> => {
  try {
    // Delete the refresh token from the database
    await prisma.refreshToken.deleteMany({
      where: {
        token: refreshToken,
        userId: userId
      }
    });

    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    throw new Error('login.failedToLogout');
  }
};
