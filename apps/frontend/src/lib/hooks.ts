"use client";

import { useState, useEffect } from 'react';
import { doc, onSnapshot, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import type { LatestState, HistoryRecord } from '@sakshi-aqi/shared';

// For now, hardcode device ID or pass it
const DEVICE_ID = "ESP32_01";

export function useLatestAQI() {
    const [data, setData] = useState<LatestState | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Devices -> {deviceId} doc
        // We decided on storing latest state in `devices/{deviceId}` doc directly in middleware code
        // Let's verify middleware logic:
        // await db.collection('devices').doc(deviceId).set(payload, { merge: true });

        // So we listen to `devices/ESP32_01`
        const docRef = doc(db, 'devices', DEVICE_ID);

        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const docData = docSnap.data();
                // Convert Timestamp to Date/string if needed, keeping it simple for now
                // Firestore Timestamps need conversion for serializable if passed to server components,
                // but this is client side.
                setData(docData as LatestState);
            } else {
                console.log("No such document!");
            }
            setLoading(false);
        }, (error) => {
            console.error("Firestore Error:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { data, loading };
}

export function useHistoryAQI() {
    const [history, setHistory] = useState<HistoryRecord[]>([]);

    useEffect(() => {
        const fetchHistory = async () => {
            // Query sensor_history, order by timestamp desc, limit 50
            const q = query(
                collection(db, 'sensor_history'),
                orderBy('timestamp', 'desc'),
                limit(24) // Last 24 readings
            );

            const querySnapshot = await getDocs(q);
            const records: HistoryRecord[] = [];
            querySnapshot.forEach((doc) => {
                const d = doc.data();
                // Convert timestamp to serializable
                records.push({
                    ...d,
                    // @ts-ignore
                    timestamp: d.timestamp?.toDate ? d.timestamp.toDate().toISOString() : new Date().toISOString()
                } as HistoryRecord);
            });

            // Reverse to show oldest to newest on left-to-right graph
            setHistory(records.reverse());
        };

        fetchHistory();
        // Poll history every 60s
        const interval = setInterval(fetchHistory, 60000);
        return () => clearInterval(interval);
    }, []);

    return history;
}
