import express from 'express';
import cors from 'cors';

export const startHealthServer = (mqttClient: any, port = 3000) => {
    const app = express();
    app.use(cors());

    app.get('/health', (req, res) => {
        res.json({
            status: 'ok',
            uptime: process.uptime(),
            mqttConnected: mqttClient.connected,
            timestamp: new Date().toISOString()
        });
    });

    app.listen(port, () => {
        console.log(`🏥 Health check running on port ${port}`);
    });
};
