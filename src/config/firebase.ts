import "dotenv/config";

import { readFileSync } from "fs";
import { resolve } from "path";

import { initializeApp, getApps, cert, type App } from "firebase-admin/app";

import { getFirestore, FieldValue } from "firebase-admin/firestore";

// Load Firebase service account JSON
const serviceAccountPath = resolve(
  process.cwd(),
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "serviceAccountKey.json",
);

const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf-8"));

// Initialize Firebase only once
function initializeFirebase(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

const firebaseApp = initializeFirebase();

export const firestore = getFirestore(firebaseApp);
export { FieldValue };
console.log("Firebase initialized successfully!");