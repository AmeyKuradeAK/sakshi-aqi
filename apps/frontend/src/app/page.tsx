"use client";

import { useLatestAQI, useHistoryAQI } from '@/lib/hooks';
import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, Wind, Droplets, Sun, CloudRain, Zap } from 'lucide-react';
import clsx from 'clsx';

function StatusBadge({ value, type }: { value: number; type: 'co' | 'o3' | 'nh3' }) {
  let status = 'Good';
  let color = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';

  // Simple threshold logic
  if (type === 'co' && value > 50) { status = 'Poor'; color = 'bg-orange-500/20 text-orange-400 border-orange-500/30'; }
  if (type === 'co' && value > 100) { status = 'Hazardous'; color = 'bg-red-500/20 text-red-400 border-red-500/30'; }
  // ... similar for others

  return (
    <span className={clsx("px-2 py-1 rounded-full text-xs font-medium border backdrop-blur-sm", color)}>
      {status}
    </span>
  );
}

export default function Dashboard() {
  const { data: latest, loading } = useLatestAQI();
  const history = useHistoryAQI();

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 pb-20">
      <div className="flex flex-col items-center gap-4">
        <Activity className="w-10 h-10 animate-spin text-indigo-500" />
        <p className="animate-pulse">Connecting to Live Stream...</p>
      </div>
    </div>
  );

  if (!latest) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
      <p>No Data Available. Start the simulator.</p>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#0B0F19] text-slate-200 p-6 md:p-12 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-indigo-500/10 pb-6 gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AQI Monitor
            </h1>
            <p className="text-slate-500 mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live from ESP32 Sensor Grid
            </p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-mono font-light tracking-tighter text-white">
              {latest.temp}°<span className="text-2xl text-slate-600">C</span>
            </div>
            <div className="text-sm text-slate-500 uppercase tracking-widest mt-1">Temperature</div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* CO Sensor */}
          <Card className="p-6 bg-slate-900/50 border-slate-800/60 backdrop-blur-xl relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-500">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <CloudRain size={80} />
            </div>
            <div className="flex justify-between items-start mb-8">
              <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
                <Wind size={24} />
              </div>
              <StatusBadge value={latest.co} type="co" />
            </div>
            <div className="space-y-1">
              <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Carbon Monoxide</h3>
              <p className="text-3xl font-semibold text-white tracking-tight">
                {latest.co} <span className="text-lg text-slate-600 font-normal">ppm</span>
              </p>
            </div>
            {/* Mini Sparkline could go here */}
          </Card>

          {/* O3 Sensor */}
          <Card className="p-6 bg-slate-900/50 border-slate-800/60 backdrop-blur-xl group hover:border-purple-500/30 transition-all duration-500">
            <div className="flex justify-between items-start mb-8">
              <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400">
                <Zap size={24} />
              </div>
              <StatusBadge value={latest.o3} type="o3" />
            </div>
            <div className="space-y-1">
              <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Ozone (O3)</h3>
              <p className="text-3xl font-semibold text-white tracking-tight">
                {latest.o3} <span className="text-lg text-slate-600 font-normal">ppm</span>
              </p>
            </div>
          </Card>

          {/* NH3 Sensor */}
          <Card className="p-6 bg-slate-900/50 border-slate-800/60 backdrop-blur-xl group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex justify-between items-start mb-8">
              <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-400">
                <Activity size={24} />
              </div>
              <StatusBadge value={latest.nh3} type="nh3" />
            </div>
            <div className="space-y-1">
              <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Ammonia (NH3)</h3>
              <p className="text-3xl font-semibold text-white tracking-tight">
                {latest.nh3} <span className="text-lg text-slate-600 font-normal">ppm</span>
              </p>
            </div>
          </Card>

          {/* Environmental */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/50 to-indigo-900/20 border-slate-800/60 backdrop-blur-xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Droplets className="text-blue-400" size={18} />
                  <span className="text-slate-400">Humidity</span>
                </div>
                <span className="text-xl font-medium text-blue-100">{latest.hum}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sun className="text-amber-400" size={18} />
                  <span className="text-slate-400">Light (LDR)</span>
                </div>
                <span className="text-xl font-medium text-amber-100">{latest.ldr}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-96">
          <Card className="lg:col-span-2 p-6 bg-slate-900/50 border-slate-800/60 backdrop-blur-xl flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-white">Pollutant Trends (Last 24h)</h3>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500"></span> CO</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500"></span> O3</span>
              </div>
            </div>

            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="timestamp"
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    tickFormatter={(val) => new Date(val).getHours() + ':00'}
                  />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                    itemStyle={{ fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="co" stroke="#6366f1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="nh3" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 bg-slate-900/50 border-slate-800/60 backdrop-blur-xl relative overflow-hidden group">
            <h3 className="text-lg font-medium text-white mb-4">System Status</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <div className="text-sm text-emerald-200">MQTT Stream Active</div>
              </div>

              <div className="text-xs text-slate-500 mt-8 leading-relaxed">
                Last updated: <span className="text-slate-300 font-mono">{new Date().toLocaleTimeString()}</span>
                <br />
                Device ID: <span className="text-slate-300 font-mono">ESP32_AQI_NODE_01</span>
              </div>

              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 blur-3xl rounded-full pointer-events-none group-hover:bg-indigo-500/30 transition-all" />
            </div>
          </Card>
        </div>

      </div>
    </main>
  );
}
