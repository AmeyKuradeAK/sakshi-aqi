# AQI Monitoring System - Implementation Plan

A complete IoT-based Air Quality Index monitoring system with MQTT event streaming, Node.js middleware, Firestore persistence, and Next.js dashboard.

---

## 1. System Architecture

The following diagram illustrates the data flow from the ESP32 simulator to the frontend dashboard.

```text
+-----------------------+           +------------------------------+
|                       |           |                              |
|  [📱 MQTT Simulator]  |---------->|  [☁️ MQTT Broker (HiveMQ)]   |
|   (Fake ESP32 Data)   |  Publish  |         (TLS: 8883)          |
|                       |           |                              |
+-----------------------+           +------------------------------+
                                                  |
                                                  | Socket Push
                                                  v
                                    +------------------------------+
                                    |                              |
                                    |  [⚙️ Middleware (Node.js)]   |
                                    |     (Subscriber Service)     |
                                    |                              |
                                    +------------------------------+
                                                  |
                            +---------------------+---------------------+
                            |                                           |
                            v                                           v
              +--------------------------+                +--------------------------+
              |                          |                |                          |
              |  [🔥 Latest State DB]    |                |    [📜 History DB]     |
              |  (devices/{id}/latest)   |                |    (sensor_history)    |
              |                          |                |                          |
              +--------------------------+                +--------------------------+
                            ^ 
                            |
                            | Poll (60s)
                            |
              +--------------------------+
              |                          |
              |  [💻 Frontend Dashboard] |
              |     (Next.js App)        |
              |                          |
              +--------------------------+
```

---

## 2. Project Structure (Monorepo)

We will use a **pnpm workspace** to manage the simulator, middleware, and frontend in a single repository.

```
sakshi-aqi/
├── 📄 pnpm-workspace.yaml          # Workspace configuration
├── 📄 package.json                 # Root package
├── 📂 packages/
│   └── 📂 shared/                  # Shared types & schemas
│       ├── 📄 types.ts             # Sensor interfaces
│       └── 📄 validation.ts        # Zod validation
│
├── 📂 apps/
│   ├── 📂 mqtt-simulator/          # 📱 Fake ESP32
│   │   ├── 📄 index.ts
│   │   └── 📄 sensor.ts            # Realistic data generation
│   │
│   ├── 📂 middleware/              # ⚙️ MQTT → Firestore Bridge
│   │   ├── 📄 index.ts
│   │   ├── 📄 mqtt.ts              # Subscriber logic
│   │   ├── 📄 firestore.ts         # Database logic
│   │   └── 📄 Dockerfile           # Production build
│   │
│   └── 📂 frontend/                # 💻 Next.js Dashboard
│       ├── 📂 app/                 # App Router
│       ├── 📂 components/          # UI Components
│       └── 📄 firestore.ts         # Polling logic
│
└── 📄 docker-compose.yml           # 🐳 Local development stack
```

---

## 3. Implementation Phases

### Phase 1: Foundation Setup
- Initialize pnpm workspace
- Set up shared TypeScript configuration
- Create `packages/shared` for common types

### Phase 2: MQTT Simulator (Fake ESP32)
- Create `apps/mqtt-simulator`
- Implement realistic random data generation (Sine waves + noise) to mimic real sensors
- Connect to HiveMQ Cloud using provided credentials
- Publish JSON payloads to `esp32/aqi/data` every 2 seconds

### Phase 3: Middleware Service
- Create `apps/middleware` (Node.js)
- **Subscribe** to `esp32/aqi/data` (Persistent connection)
- **Process**: Validate incoming data against schemas
- **Store**:
  1. **Latest State**: Overwrite `devices/{deviceId}/latest` for real-time dashboard.
  2. **History**: Append to `sensor_history` collection for graphs.
- Add `/health` endpoint for monitoring.
- Dockerize the service.

### Phase 4: Frontend Dashboard
- Create `apps/frontend` (Next.js 14)
- Connect to Firestore using Client SDK
- **Polling Strategy**: Fetch `latest` document every 60 seconds (Client-side)
- **Components**:
  - `SensorCard`: Modern UI card for each metric (CO, O3, NH3, Temp, Hum)
  - `HistoryChart`: Line chart using Recharts for historical trends
  - `StatusIndicator`: Visual feedback for AQI levels
- Styling: Tailwind CSS with a clean, premium aesthetic (Glassmorphism/Dark mode).

### Phase 5: Deployment & Docker
- Create `docker-compose.yml` to run the whole stack locally.
- Document deployment steps for the middleware (e.g., to Koyeb/VPS) and frontend (Vercel).

---

## 4. Key Configuration

### MQTT Credentials (HiveMQ)
- **Host**: `c7a4a89c3cbb44aaa544db153caf038e.s1.eu.hivemq.cloud`
- **Port**: `8883` (TLS)
- **User**: `hivemq.webclient.1767555915675`
- **Pass**: `b45N.$F;XDm7:0lyYatA`

### Database Schema

**1. Latest State (`devices/{id}/latest`)**
```json
{
  "co": 12.5,
  "o3": 0.045,
  "nh3": 8.2,
  "temp": 24.5,
  "hum": 60,
  "ldr": 3500,
  "timestamp": "2024-03-20T10:00:00Z" (ISO String)
}
```

**2. History (`sensor_history`)**
```json
{
  "deviceId": "ESP32_AQI",
  "co": 12.5,
  ...
  "timestamp": Timestamp (Firestore)
}
```

---

## 5. Next Steps

> [!TIP]
> **Ready to Start?** 
> I will begin with **Phase 1: Foundation Setup** to initialize the workspace and shared packages.
