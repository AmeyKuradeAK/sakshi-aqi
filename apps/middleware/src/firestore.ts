import { initializeApp, cert, getApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import { LatestState, HistoryRecord } from '@sakshi-aqi/shared';

dotenv.config({ path: '../../.env' });

// Initialize Firebase Admin
// If GOOGLE_APPLICATION_CREDENTIALS is set, it auto-detects.
// Otherwise we might need to parse the JSON file manually if it's passed as path string
// For now relying on standard environment variable behavior or path

let db: FirebaseFirestore.Firestore;

try {
    // Check if app already exists (for hot reload)
    try {
        getApp();
    } catch {
        const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

        if (serviceAccountPath) {
            initializeApp({
                credential: cert(serviceAccountPath)
            });
        } else {
            console.warn("⚠️ No GOOGLE_APPLICATION_CREDENTIALS found, Firestore will fail if not in Google Cloud environment.");
            initializeApp();
        }
    }
    db = getFirestore();
} catch (error) {
    console.error("❌ Firebase Init Error:", error);
}

export const firestoreService = {
    async updateLatest(deviceId: string, data: any) {
        if (!db) return;
        try {
            const docRef = db.collection('devices').doc(deviceId).collection('live').doc('latest');
            // Or devices/{deviceId}/latest as per plan? 
            // Plan said: devices/{deviceId}/latest (document) vs devices/{deviceId}/latest (collection?)
            // Let's stick to devices/{deviceId}/latest as a document in a subcollection or root?
            // "devices/{id}/latest" implies devices is collection, {id} is doc, latest is... field? No, "latest" document?
            // Better: collection "latest_states" -> doc "{deviceId}" 
            // OR Plan: "devices/{deviceId}/latest" -> This implies `devices` (col) -> `id` (doc) -> `latest` (subcol) -> `state` (doc)? 
            // Let's use: collection `devices`, doc `{deviceId}`. Field `latest`? 
            // Or `devices` (col) -> `{deviceId}` (doc). Merged? 
            // Plan Check: "devices/{deviceId}/latest" (Overwrite)
            // This usually means `db.doc('devices/' + deviceId + '/latest')` ? No, that's invalid (odd segments). 
            // Valid path: col/doc/subcol/doc.
            // So `devices` (col) -> `ESP32` (doc) -> `data` (subcol) -> `latest` (doc).
            // SIMPLER: collection `latest_states` -> doc `ESP32`.

            // Let's follow the plan literally: `devices/{deviceId}/latest` 
            // If `devices` is collection, `deviceId` is doc. `latest` ??? 
            // `latest` must be a subcollection if it has documents? 
            // Or `latest` is the document name? 
            // If `deviceId` is the document, we can store data in it directly.

            // Let's go with:
            // - Latest: `devices/{deviceId}` (Document) - easier to read.
            // - History: `sensor_history` (Collection) - easier to query.

            const payload: LatestState = {
                ...data,
                updatedAt: FieldValue.serverTimestamp(),
                deviceId
            };

            await db.collection('devices').doc(deviceId).set(payload, { merge: true });
            console.log(`💾 Saved latest state for ${deviceId}`);
        } catch (err) {
            console.error("Firestore Write Error:", err);
        }
    },

    async appendHistory(deviceId: string, data: any) {
        if (!db) return;
        try {
            const payload: HistoryRecord = {
                ...data,
                timestamp: FieldValue.serverTimestamp(),
                deviceId
            };

            await db.collection('sensor_history').add(payload);
            console.log(`📜 Appended history for ${deviceId}`);
        } catch (err) {
            console.error("Firestore History Error:", err);
        }
    }
};
