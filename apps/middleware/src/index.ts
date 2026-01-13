import * as dotenv from 'dotenv';
import { setupMqtt } from './mqtt.js';
import { startHealthServer } from './health.js';

dotenv.config({ path: '../../.env' });

const BROKER_URL = process.env.MQTT_BROKER;
const USER = process.env.MQTT_USER;
const PASS = process.env.MQTT_PASS;

if (!BROKER_URL || !USER || !PASS) {
    console.error("❌ Missing MQTT credentials in .env");
    process.exit(1);
}

console.log("🚀 Starting Middleware...");

const mqttClient = setupMqtt(BROKER_URL, USER, PASS);
startHealthServer(mqttClient, 3000);
