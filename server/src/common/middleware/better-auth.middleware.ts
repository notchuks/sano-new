import { Injectable, NestMiddleware } from '@nestjs/common';
// import { betterAuth } from 'better-auth';
// import { database } from 'better-auth/adapters/postgres';
import { NextFunction, Request, Response } from 'express';

// This is a placeholder middleware for better-auth integration
// You'll need to configure it based on your better-auth setup
@Injectable()
export class BetterAuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // For now, we'll extract user from headers if present
    // In production, integrate with better-auth session management
    const userId = req.headers['x-user-id'] as string;
    const userEmail = req.headers['x-user-email'] as string;
    const userRole = req.headers['x-user-role'] as string;

    // if (userId && userEmail && userRole) {
    //   req.user = {
    //     id: userId,
    //     email: userEmail,
    //     role: userRole,
    //   };
    // }

    next();
  }
}
