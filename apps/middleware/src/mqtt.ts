import mqtt from 'mqtt';
import { validateSensorData } from '@sakshi-aqi/shared';
import { firestoreService } from './firestore.js';

export const setupMqtt = (brokerUrl: string, user: string, pass: string) => {
    const client = mqtt.connect(brokerUrl, {
        username: user,
        password: pass,
        rejectUnauthorized: false
    });

    client.on('connect', () => {
        console.log('✅ Middleware connected to Broker');
        client.subscribe('esp32/aqi/data', (err) => {
            if (!err) {
                console.log('👂 Subscribed to esp32/aqi/data');
            }
        });
    });

    client.on('message', async (topic, message) => {
        try {
            const payloadString = message.toString();
            // console.log(`📨 Received: ${payloadString}`);

            const jsonData = JSON.parse(payloadString);

            // Validate
            const validation = validateSensorData(jsonData);

            if (!validation.success) {
                console.warn('⚠️ Invalid Data:', validation.error);
                return;
            }

            // Process and Store
            // Assuming deviceId is part of topic or fixed for now since payload doesn't have it?
            // ESP32 Code: `client.publish("esp32/aqi/data", payload.c_str());`
            // Topic structure: `esp32/aqi/data` - doesn't have ID.
            // We will assign a default ID "ESP32_01" or parse from topic if we change topic structure.
            const deviceId = "ESP32_01";

            const data = validation.data;

            // Parallel writes
            await Promise.all([
                firestoreService.updateLatest(deviceId, data),
                firestoreService.appendHistory(deviceId, data)
            ]);

        } catch (e) {
            console.error('Processing Error:', e);
        }
    });

    return client;
};
