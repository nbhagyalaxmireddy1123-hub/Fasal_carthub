import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'fasalcart_super_secret_jwt_key_2026';

export interface AuthenticatedUser {
  id: string;
  role: string;
  email?: string;
  phone?: string;
  name?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export function generateToken(payload: AuthenticatedUser): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthenticatedUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
  } catch {
    return null;
  }
}

/**
 * Authentication Middleware: Extracts JWT from Authorization header or fallback user context
 */
export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
      return next();
    }
  }

  // Fallback support for client header or demo session
  const headerUserId = req.headers['x-user-id'] as string;
  const headerUserRole = req.headers['x-user-role'] as string;

  if (headerUserId) {
    req.user = {
      id: headerUserId,
      role: (headerUserRole || 'FARMER').toUpperCase(),
    };
    return next();
  }

  // Allow next for optional auth, or endpoints can explicitly call requireAuth
  next();
}

/**
 * Strict authentication guard
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required to access this resource',
      },
    });
  }
  next();
}

/**
 * Role-Based Access Control Guard
 */
export function requireRole(allowedRoles: string[]) {
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication token required to access this resource',
        },
      });
    }

    const userRole = (req.user.role || '').toUpperCase();
    if (!normalizedAllowed.includes(userRole) && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Access denied. Authorized roles: [${allowedRoles.join(', ')}]`,
        },
      });
    }

    next();
  };
}

/**
 * Specific Role Middleware Guards
 */
export const requireFarmerOrFPO = requireRole(['FARMER', 'FPO']);
export const requireBuyer = requireRole(['BUYER']);
export const requireAdmin = requireRole(['ADMIN', 'SUPER_ADMIN']);
