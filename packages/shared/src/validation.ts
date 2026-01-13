import { z } from 'zod';

export const SensorDataSchema = z.object({
    co: z.number().min(0).max(1000).optional().default(0), // Allow some flexibility
    o3: z.number().min(0).max(10).optional().default(0),
    nh3: z.number().min(0).max(500).optional().default(0),
    temp: z.number().min(-50).max(100),
    hum: z.number().min(0).max(100),
    ldr: z.number().min(0).max(4096)
});

export type SensorDataInput = z.infer<typeof SensorDataSchema>;

export const validateSensorData = (data: unknown) => {
    return SensorDataSchema.safeParse(data);
};
