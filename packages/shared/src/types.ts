export interface SensorData {
    co: number;      // CO ppm
    o3: number;      // O3 ppm
    nh3: number;     // NH3 ppm
    temp: number;    // Temperature °C
    hum: number;     // Humidity %
    ldr: number;     // Light sensor raw ADC value
}

// Data packet sent from MQTT
export interface MqttPayload extends SensorData {
    // MQTT payloads might just be the sensor data, 
    // but if we add metadata later, it goes here.
}

// Stored in Firestore (Latest State)
export interface LatestState extends SensorData {
    updatedAt: Date | string; // Firestore Timestamp conversion
    deviceId: string;
}

// Stored in Firestore (History)
export interface HistoryRecord extends SensorData {
    timestamp: Date | string;
    deviceId: string;
}
