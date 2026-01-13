"use client";

import { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import type { LatestState, HistoryRecord } from '@sakshi-aqi/shared';

// Device ID (matches what middleware writes)
const DEVICE_ID = "ESP32_01";
const POLL_INTERVAL = 60000; // 60 seconds

export function useLatestAQI() {
    const [data, setData] = useState<LatestState | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLatest = async () => {
            try {
                const docRef = doc(db, 'devices', DEVICE_ID);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setData(docSnap.data() as LatestState);
                    setError(null);
                } else {
                    setError("No data available yet");
                }
            } catch (err) {
                console.error("Firestore Error:", err);
                setError("Failed to fetch data");
            } finally {
                setLoading(false);
            }
        };

        // Initial fetch
        fetchLatest();

        // Poll every 60 seconds
        const interval = setInterval(fetchLatest, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, []);

    return { data, loading, error };
}

export function useHistoryAQI() {
    const [history, setHistory] = useState<HistoryRecord[]>([]);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const q = query(
                    collection(db, 'sensor_history'),
                    orderBy('timestamp', 'desc'),
                    limit(24) // Last 24 readings
                );

                const querySnapshot = await getDocs(q);
                const records: HistoryRecord[] = [];
                querySnapshot.forEach((doc) => {
                    const d = doc.data();
                    records.push({
                        ...d,
                        // @ts-ignore
                        timestamp: d.timestamp?.toDate ? d.timestamp.toDate().toISOString() : new Date().toISOString()
                    } as HistoryRecord);
                });

                // Reverse to show oldest to newest on chart
                setHistory(records.reverse());
            } catch (err) {
                console.error("History fetch error:", err);
            }
        };

        fetchHistory();
        // Poll every 60 seconds
        const interval = setInterval(fetchHistory, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, []);

    return history;
}
