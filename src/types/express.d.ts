// src/types/express.d.ts
import "express";

// User payload interface for JWT
export interface UserPayload {
  id: string;
  [key: string]: any; // For any additional user properties
}

declare global {
  namespace Express {
    interface Request {
      t: (key: string, options?: Record<string, unknown>) => string;
      lng?: string;
      user?: UserPayload;
    }

    interface Locals {
      t: (key: string, options?: Record<string, unknown>) => string;
      lng: string;
    }
  }
}

export {};
