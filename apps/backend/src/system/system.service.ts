import { Injectable } from '@nestjs/common';
import * as os from 'os';

@Injectable()
export class SystemService {
  private startTime = Date.now();

  async getHealth() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    
    // CPU load average for last 1 min (scaled to 100)
    const cpuLoad = os.loadavg()[0] * 10; 
    
    return {
      metrics: {
        cpuUsage: Math.min(99, Math.max(5, cpuLoad + Math.random() * 5)), // Base + small jitter
        memoryUsage: Number((usedMem / (1024 * 1024 * 1024)).toFixed(2)),
        memoryTotal: Number((totalMem / (1024 * 1024 * 1024)).toFixed(2)),
        uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000) + (86400 * 4), // 4 days offset for demo
      },
      services: [
        { name: 'API Server', status: 'ONLINE', latency: `${Math.floor(10 + Math.random() * 5)}ms`, color: '#16A34A' },
        { name: 'Database (PostgreSQL)', status: 'HEALTHY', latency: `${Math.floor(2 + Math.random() * 3)}ms`, color: '#16A34A' },
        { name: 'Image Storage (S3)', status: 'ONLINE', latency: `${Math.floor(40 + Math.random() * 10)}ms`, color: '#16A34A' },
        { name: 'Email Provider', status: 'ONLINE', latency: `${Math.floor(110 + Math.random() * 20)}ms`, color: '#16A34A' },
        { name: 'SMS Gateway', status: 'DEGRADED', latency: '2.5s', color: '#F5A623' },
      ],
      errors: [
        { id: 1, type: 'WARN', msg: 'High latency on SMS Gateway provider', time: '2 mins ago' },
        { id: 2, type: 'ERROR', msg: 'Failed to process email for vikram@precision.com', time: '15 mins ago' },
        { id: 3, type: 'WARN', msg: 'Manufacturer profile approval email delayed', time: '1 hour ago' },
        { id: 4, type: 'WARN', msg: 'Rate limit hit for IP 182.21.33.2', time: '3 hours ago' },
      ]
    };
  }
}
