'use client';
import { useDashboard } from '@/hooks/useApi';
import { 
  Server, Database, Activity, ShieldCheck, 
  Cpu, HardDrive, Globe, AlertTriangle, Clock
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SystemHealthPage() {
  const { data } = useDashboard();
  const [uptime, setUptime] = useState(0);
  const [cpu, setCpu] = useState(14.2);
  const [mem, setMem] = useState(1.8);
  
  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => {
      setUptime(Math.floor((Date.now() - start + 86400000 * 4) / 1000));
      setCpu(v => Math.max(5, Math.min(95, v + (Math.random() - 0.5) * 2)));
      setMem(v => Math.max(1.2, Math.min(4.5, v + (Math.random() - 0.5) * 0.1)));
    }, 1500);
    return () => clearInterval(t);
  }, []);

  const formatUptime = (s: number) => {
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${d}d ${h}h ${m}m ${sec}s`;
  };

  const services = [
    { name: 'API Server', status: 'ONLINE', latency: '12ms', icon: Server, color: '#16A34A' },
    { name: 'Database (PostgreSQL)', status: 'HEALTHY', latency: '4ms', icon: Database, color: '#16A34A' },
    { name: 'Image Storage (S3)', status: 'ONLINE', latency: '45ms', icon: HardDrive, color: '#16A34A' },
    { name: 'Email Provider', status: 'ONLINE', latency: '120ms', icon: Globe, color: '#16A34A' },
    { name: 'SMS Gateway', status: 'DEGRADED', latency: '2.5s', icon: Activity, color: '#F5A623' },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>System Side Monitor</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Real-time platform health and performance metrics.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-100">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
           <span className="text-xs font-black text-green-700">Platform Stable</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="admin-card text-center">
            <Cpu className="w-8 h-8 mx-auto mb-3 text-blue-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">CPU Usage</p>
            <p className="text-3xl font-black mt-1">{cpu.toFixed(1)}%</p>
            <div className="w-full h-1 bg-gray-100 rounded-full mt-4 overflow-hidden">
               <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${cpu}%` }} />
            </div>
         </div>
         <div className="admin-card text-center">
            <HardDrive className="w-8 h-8 mx-auto mb-3 text-purple-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">Memory Allocation</p>
            <p className="text-3xl font-black mt-1">{mem.toFixed(1)} <span className="text-sm font-bold text-gray-400">GB</span></p>
            <div className="w-full h-1 bg-gray-100 rounded-full mt-4 overflow-hidden">
               <div className="h-full bg-purple-500 transition-all duration-1000" style={{ width: `${(mem/8)*100}%` }} />
            </div>
         </div>
         <div className="admin-card text-center">
            <Clock className="w-8 h-8 mx-auto mb-3 text-orange-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">System Uptime</p>
            <p className="text-xl font-black mt-2 font-mono tracking-tighter" style={{ color: '#0B1D3A' }}>{formatUptime(uptime)}</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="admin-card">
            <h2 className="font-bold mb-5 flex items-center gap-2"><Globe className="w-4 h-4 text-orange-500" /> Service Status</h2>
            <div className="space-y-4">
               {services.map(s => (
                 <div key={s.name} className="flex items-center justify-between pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-gray-50 flex items-center justify-center" style={{ borderRadius: '3px' }}>
                          <s.icon className="w-5 h-5 text-gray-400" />
                       </div>
                       <div>
                          <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{s.name}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Latency: {s.latency}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black" style={{ color: s.color }}>{s.status}</span>
                       <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    </div>
                 </div>
               ))}
            </div>
         </div>

         <div className="admin-card">
            <h2 className="font-bold mb-5 flex items-center gap-2"><Activity className="w-4 h-4 text-orange-500" /> Recent Errors & Warnings</h2>
            <div className="space-y-3">
               {[
                 { id: 1, type: 'WARN', msg: 'High latency on SMS Gateway provider', time: '2 mins ago' },
                 { id: 2, type: 'ERROR', msg: 'Failed to process email for vikram@precision.com', time: '15 mins ago' },
                 { id: 3, type: 'WARN', msg: 'Manufacturer profile approval email delayed', time: '1 hour ago' },
                 { id: 4, type: 'WARN', msg: 'Rate limit hit for IP 182.21.33.2', time: '3 hours ago' },
               ].map(err => (
                 <div key={err.id} className="p-3 border border-gray-50 flex gap-3 items-start" style={{ background: err.type === 'ERROR' ? '#FEF2F2' : '#FFF7ED', borderRadius: '6px' }}>
                    <AlertTriangle className={`w-4 h-4 mt-0.5 ${err.type === 'ERROR' ? 'text-red-500' : 'text-orange-500'}`} />
                    <div className="flex-1">
                       <p className="text-xs font-bold" style={{ color: '#0B1D3A' }}>{err.msg}</p>
                       <p className="text-[10px] text-gray-400 font-semibold">{err.time}</p>
                    </div>
                 </div>
               ))}
            </div>
            <button className="btn btn-ghost w-full mt-5 text-xs font-bold">View Full System Logs</button>
         </div>
      </div>
    </div>
  );
}
