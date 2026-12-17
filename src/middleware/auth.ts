import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
}

async function upsertFirebaseUser(decodedToken: DecodedIdToken) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid: decodedToken.uid,
        email: decodedToken.email || `${decodedToken.uid}@raitha.in`,
        name: decodedToken.name || 'Farmer / ರೈತರು',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: decodedToken.email || `${decodedToken.uid}@raitha.in`,
          name: decodedToken.name || 'Farmer / ರೈತರು',
        },
      })
      .returning();
    return result[0];
  } catch {
    return undefined;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    req.dbUser = await upsertFirebaseUser(decodedToken);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split('Bearer ')[1];
    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      req.user = decodedToken;
      req.dbUser = await upsertFirebaseUser(decodedToken);
    } catch {
      // Proceed as guest
    }
  }
  next();
};
