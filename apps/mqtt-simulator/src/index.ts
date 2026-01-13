import mqtt from 'mqtt';
import * as dotenv from 'dotenv';
import { SensorGenerator } from './sensor.js';

dotenv.config({ path: '../../.env' }); // Load from root

const BROKER_URL = process.env.MQTT_BROKER;
const USERNAME = process.env.MQTT_USER;
const PASSWORD = process.env.MQTT_PASS;

if (!BROKER_URL || !USERNAME || !PASSWORD) {
    console.error("Missing MQTT credentials in .env");
    process.exit(1);
}

const client = mqtt.connect(BROKER_URL, {
    username: USERNAME,
    password: PASSWORD,
    rejectUnauthorized: false
});

const generator = new SensorGenerator();

client.on('connect', () => {
    console.log('✅ Simulator connected to HiveMQ');

    setInterval(() => {
        const data = generator.generate();
        const payload = JSON.stringify(data);

        client.publish('esp32/aqi/data', payload);
        console.log(`📡 Published: ${payload}`);
    }, 2000);
});

client.on('error', (err) => {
    console.error('❌ MQTT Error:', err);
});
