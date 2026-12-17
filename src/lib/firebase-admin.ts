import admin from 'firebase-admin';
// @ts-ignore
import config from '../../firebase-applet-config.json';

const adminAny = (admin && (admin as any).default) || admin;

if (!adminAny.apps || !adminAny.apps.length) {
  try {
    adminAny.initializeApp({
      projectId: config.projectId,
    });
  } catch (e) {
    console.warn('Firebase Admin init warning:', e);
  }
}

export const adminAuth = typeof adminAny.auth === 'function' ? adminAny.auth() : null;
export const adminDb = typeof adminAny.firestore === 'function' ? adminAny.firestore() : null;
