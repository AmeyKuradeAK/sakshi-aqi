"use client";

import { useLatestAQI, useHistoryAQI } from '@/lib/hooks';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Helper to get AQI status
function getAQIStatus(co: number, o3: number, nh3: number) {
  const maxValue = Math.max(co, nh3 * 2);
  if (maxValue < 30) return { level: 'Good', color: '#00D9FF' };
  if (maxValue < 60) return { level: 'Moderate', color: '#00D9FF' };
  if (maxValue < 100) return { level: 'Unhealthy', color: '#FF6B6B' };
  return { level: 'Hazardous', color: '#FF6B6B' };
}

// Metric Card Component
function MetricCard({
  label,
  value,
  unit,
  icon,
  live = true
}: {
  label: string;
  value: number | string;
  unit: string;
  icon: string;
  live?: boolean;
}) {
  return (
    <div className="bg-[#161B22] border border-[#30363D] rounded-xl p-5 hover:border-[#00D9FF]/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-[#8B949E] text-sm font-medium">{label}</span>
        </div>
        {live && (
          <span className="flex items-center gap-1.5 text-xs text-[#00D9FF]">
            <span className="w-1.5 h-1.5 bg-[#00D9FF] rounded-full animate-pulse"></span>
            LIVE
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-[#F0F6FC] metric-value">{value}</span>
        <span className="text-[#8B949E] text-sm">{unit}</span>
      </div>
    </div>
  );
}

// AQI Circle Component
function AQICircle({ value, status, color }: { value: number; status: string; color: string }) {
  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className="w-32 h-32 rounded-full flex items-center justify-center border-4 relative"
        style={{
          borderColor: color,
          boxShadow: `0 0 30px ${color}40`
        }}
      >
        <span className="text-4xl font-bold text-[#F0F6FC]">{value}</span>
      </div>
      <span className="mt-3 text-lg font-medium" style={{ color }}>{status}</span>
      <span className="text-[#8B949E] text-sm">AQI</span>
    </div>
  );
}

export default function Dashboard() {
  const { data: latest, loading, error } = useLatestAQI();
  const history = useHistoryAQI();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-[#00D9FF] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[#8B949E]">Loading sensor data...</p>
        </div>
      </div>
    );
  }

  if (error || !latest) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#8B949E] mb-2">{error || "No data available"}</p>
          <p className="text-[#30363D] text-sm">Waiting for sensor data from Firestore...</p>
        </div>
      </div>
    );
  }

  const aqi = getAQIStatus(latest.co, latest.o3, latest.nh3);
  const aqiValue = Math.round(latest.co + (latest.nh3 * 2) + (latest.o3 * 100));

  return (
    <main className="min-h-screen bg-[#0D1117] p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-6 border-b border-[#30363D]">
          <div>
            <h1 className="text-2xl font-bold text-[#F0F6FC]">Air Quality Dashboard</h1>
            <p className="text-[#8B949E] text-sm mt-1">Real-time monitoring from ESP32 sensors</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span className="flex items-center gap-2 px-3 py-1.5 bg-[#161B22] border border-[#30363D] rounded-lg text-sm">
              <span className="w-2 h-2 bg-[#00D9FF] rounded-full animate-pulse"></span>
              <span className="text-[#F0F6FC]">ESP32_01</span>
            </span>
            <span className="text-[#8B949E] text-sm">
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Left: AQI Index */}
          <div className="bg-[#161B22] border border-[#30363D] rounded-xl p-6 flex flex-col items-center justify-center">
            <h3 className="text-[#8B949E] text-sm font-medium mb-6">Air Quality Index</h3>
            <AQICircle value={aqiValue} status={aqi.level} color={aqi.color} />
            <p className="text-[#8B949E] text-xs mt-6 text-center max-w-[180px]">
              Based on CO, O3, and NH3 concentration levels
            </p>
          </div>

          {/* Right: Metrics Grid */}
          <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
            <MetricCard label="CO" value={latest.co.toFixed(1)} unit="ppm" icon="💨" />
            <MetricCard label="O₃" value={latest.o3.toFixed(3)} unit="ppm" icon="⚡" />
            <MetricCard label="NH₃" value={latest.nh3.toFixed(1)} unit="ppm" icon="🧪" />
            <MetricCard label="Temperature" value={latest.temp.toFixed(1)} unit="°C" icon="🌡️" />
            <MetricCard label="Humidity" value={latest.hum.toFixed(0)} unit="%" icon="💧" />
            <MetricCard label="Light" value={latest.ldr} unit="lux" icon="☀️" />
          </div>
        </div>

        {/* Chart Section */}
        <div className="mt-6 bg-[#161B22] border border-[#30363D] rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[#F0F6FC] font-medium">Pollutant Trends</h3>
            <div className="flex items-center gap-4 text-xs text-[#8B949E]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00D9FF]"></span> CO
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#8B949E]"></span> NH₃
              </span>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#30363D" />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fill: '#8B949E', fontSize: 11 }}
                  tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  stroke="#30363D"
                />
                <YAxis tick={{ fill: '#8B949E', fontSize: 11 }} stroke="#30363D" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161B22',
                    borderColor: '#30363D',
                    borderRadius: '8px',
                    color: '#F0F6FC'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="co"
                  stroke="#00D9FF"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#00D9FF' }}
                />
                <Line
                  type="monotone"
                  dataKey="nh3"
                  stroke="#8B949E"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-[#30363D] text-xs">
          Polling Firestore every 60 seconds • Data from ESP32 via MQTT
        </footer>

      </div>
    </main>
  );
}
