import { useSystemHealth } from '@/hooks/useApi';
import { 
  Server, Database, Activity, ShieldCheck, 
  Cpu, HardDrive, Globe, AlertTriangle, Clock
} from 'lucide-react';

export default function SystemHealthPage() {
  const { data: healthData, isLoading } = useSystemHealth();

  if (isLoading || !healthData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const metrics = healthData.metrics || { cpuUsage: 0, memoryUsage: 0, memoryTotal: 1, uptimeSeconds: 0 };
  const services = healthData.services || [];
  const errors = healthData.errors || [];

  const formatUptime = (s: number = 0) => {
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${d}d ${h}h ${m}m ${sec}s`;
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>System Monitor</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Real-time platform health and performance metrics.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-none bg-green-50 border border-green-100">
           <div className="w-2 h-2 rounded-none bg-green-500 animate-pulse" />
           <span className="text-xs font-black text-green-700">Platform Stable</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="admin-card text-center">
            <Cpu className="w-8 h-8 mx-auto mb-3 text-blue-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">CPU Usage</p>
            <p className="text-3xl font-black mt-1">{(metrics.cpuUsage || 0).toFixed(1)}%</p>
            <div className="w-full h-1 bg-gray-100 rounded-none mt-4 overflow-hidden">
               <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${metrics.cpuUsage || 0}%` }} />
            </div>
         </div>
         <div className="admin-card text-center">
            <HardDrive className="w-8 h-8 mx-auto mb-3 text-purple-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">Memory Allocation</p>
            <p className="text-3xl font-black mt-1">{(metrics.memoryUsage || 0).toFixed(1)} <span className="text-sm font-bold text-gray-400">GB</span></p>
            <div className="w-full h-1 bg-gray-100 rounded-none mt-4 overflow-hidden">
               <div className="h-full bg-purple-500 transition-all duration-1000" style={{ width: `${((metrics.memoryUsage || 0) / (metrics.memoryTotal || 1)) * 100}%` }} />
            </div>
         </div>
         <div className="admin-card text-center">
            <Clock className="w-8 h-8 mx-auto mb-3 text-orange-500" />
            <p className="text-xs font-bold text-gray-400 uppercase">System Uptime</p>
            <p className="text-xl font-black mt-2 font-mono tracking-tighter" style={{ color: '#0B1D3A' }}>{formatUptime(metrics.uptimeSeconds)}</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="admin-card">
            <h2 className="font-bold mb-5 flex items-center gap-2"><Globe className="w-4 h-4 text-orange-500" /> Service Status</h2>
            <div className="space-y-4">
               {services.map(s => {
                 const Icon = s.name.includes('Database') ? Database 
                           : s.name.includes('API') ? Server
                           : s.name.includes('Image') ? HardDrive
                           : s.name.includes('Email') ? Globe
                           : Activity;
                 return (
                  <div key={s.name} className="flex items-center justify-between pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-50 flex items-center justify-center" style={{ borderRadius: 0 }}>
                           <Icon className="w-5 h-5 text-gray-400" />
                        </div>
                        <div>
                           <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{s.name}</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase">Latency: {s.latency}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black" style={{ color: s.color }}>{s.status}</span>
                        <div className="w-2 h-2 rounded-none" style={{ background: s.color }} />
                     </div>
                  </div>
                 );
               })}
            </div>
         </div>

         <div className="admin-card">
            <h2 className="font-bold mb-5 flex items-center gap-2"><Activity className="w-4 h-4 text-orange-500" /> Recent Errors & Warnings</h2>
            <div className="space-y-3">
               {errors.map(err => (
                 <div key={err.id} className="p-3 border border-gray-50 flex gap-3 items-start" style={{ background: err.type === 'ERROR' ? '#FEF2F2' : '#FFF7ED', borderRadius: 0 }}>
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
