import fs from 'node:fs';
import path from 'node:path';
import { cert, getApp, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

const globalForFirebase = globalThis as unknown as {
  __logimasterFirestore?: Firestore | null;
  __logimasterFirestoreInitialized?: boolean;
};

function stripSurroundingQuotes(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function readServiceAccount(): ServiceAccount | null {
  // 1. Base64-encoded JSON (recommended single env var for Vercel)
  const b64 = stripSurroundingQuotes(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64);
  if (b64) {
    try {
      const jsonStr = Buffer.from(b64, 'base64').toString('utf8');
      return JSON.parse(jsonStr) as ServiceAccount;
    } catch (err) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT_BASE64:', err);
    }
  }

  // 2. Raw JSON string env var
  const rawJson = stripSurroundingQuotes(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (rawJson) {
    try {
      return JSON.parse(rawJson) as ServiceAccount;
    } catch (err) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    }
  }

  // 3. Separate env vars
  const projectId = stripSurroundingQuotes(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = stripSurroundingQuotes(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = stripSurroundingQuotes(process.env.FIREBASE_PRIVATE_KEY)?.replace(/\\n/g, '\n');
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  // 4. Local key file (gitignored)
  const candidates = [
    process.env.GOOGLE_APPLICATION_CREDENTIALS,
    path.join(process.cwd(), 'firebase-service-account.json'),
  ].filter((p): p is string => Boolean(p));

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as ServiceAccount;
        if (parsed.projectId || (parsed as unknown as { project_id?: string }).project_id) {
          return parsed;
        }
      }
    } catch (err) {
      console.error(`Failed reading Firebase credentials file at ${filePath}:`, err);
    }
  }

  return null;
}

export function isFirebaseConfigured(): boolean {
  return getFirestoreDb() !== null;
}

export function getFirestoreDb(): Firestore | null {
  if (globalForFirebase.__logimasterFirestoreInitialized) {
    return globalForFirebase.__logimasterFirestore ?? null;
  }

  const serviceAccount = readServiceAccount();
  if (!serviceAccount) {
    globalForFirebase.__logimasterFirestoreInitialized = true;
    globalForFirebase.__logimasterFirestore = null;
    return null;
  }

  try {
    const app =
      getApps().length > 0
        ? getApp()
        : initializeApp({
            credential: cert(serviceAccount),
            projectId:
              serviceAccount.projectId ||
              (serviceAccount as unknown as { project_id?: string }).project_id ||
              'logics-master',
          });

    const db = getFirestore(app);
    try {
      db.settings({ ignoreUndefinedProperties: true });
    } catch {
      // settings() can only be called once per Firestore instance
    }

    globalForFirebase.__logimasterFirestoreInitialized = true;
    globalForFirebase.__logimasterFirestore = db;
    return db;
  } catch (err) {
    console.error('Firebase Admin initialization error:', err);
    globalForFirebase.__logimasterFirestoreInitialized = true;
    globalForFirebase.__logimasterFirestore = null;
    return null;
  }
}
