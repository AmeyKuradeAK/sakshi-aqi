import { SensorData } from '@sakshi-aqi/shared';

export class SensorGenerator {
    private timeOffset = 0;

    // Simulate realistic day/night cycle and random fluctuations
    generate(): SensorData {
        this.timeOffset += 0.1;

        // Sine wave for temperature (day/night cycle)
        const tempBase = 25 + Math.sin(this.timeOffset) * 5;
        const temp = parseFloat((tempBase + (Math.random() - 0.5) * 2).toFixed(1));

        // Humidity inversely related to temp roughly
        const humBase = 60 - Math.sin(this.timeOffset) * 15;
        const hum = parseFloat((humBase + (Math.random() - 0.5) * 5).toFixed(0));

        // Pollutants - random spikes
        // CO: 10-100 typical, spike to 500
        const co = parseFloat((Math.random() * 50 + (Math.random() > 0.95 ? 200 : 0)).toFixed(2));

        // O3: 0.01 - 0.1
        const o3 = parseFloat((Math.random() * 0.05 + 0.01).toFixed(3));

        // NH3: 5 - 50
        const nh3 = parseFloat((Math.random() * 20 + 5).toFixed(2));

        // LDR: 0-4095 (Light) - Follows sun (inverse of temp sine sort of, aligned with day)
        const ldrBase = 2000 + Math.sin(this.timeOffset) * 1500;
        const ldr = Math.max(0, Math.min(4095, Math.floor(ldrBase + (Math.random() - 0.5) * 100)));

        return {
            co,
            o3,
            nh3,
            temp,
            hum,
            ldr
        };
    }
}
