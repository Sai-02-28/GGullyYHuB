'use client';
import Link from 'next/link';
import { useDashboard } from '@/hooks/useApi';
import { Factory, ClipboardCheck, CheckCircle2, MessageSquare, TrendingUp, Clock, ArrowRight, Building2 } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string, string> = { PENDING:'badge-pending',APPROVED:'badge-approved',REJECTED:'badge-rejected',NEW:'badge-new',MATCHED:'badge-matched',IN_PROGRESS:'badge-inprogress',CLOSED:'badge-closed' };
const LBLS: Record<string, string> = { PENDING:'Pending',APPROVED:'Approved',REJECTED:'Rejected',NEW:'New',MATCHED:'Matched',IN_PROGRESS:'In Progress',CLOSED:'Closed' };

function StatCard({ label, value, icon: Icon, color, bg, loading, urgent }: any) {
  return (
    <div className="admin-stat flex items-start gap-4 relative overflow-hidden" style={{ border: urgent && value > 0 ? `1.5px solid ${color}50` : undefined }}>
      {urgent && value > 0 && <div className="absolute top-0 left-0 right-0 h-0.5 animate-pulse" style={{ background: color }} />}
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative" style={{ background: bg }}>
        <Icon className="w-5 h-5" style={{ color }} />
        {urgent && value > 0 && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white animate-ping" style={{ background: color }} />}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9AA3B5' }}>{label}</p>
        {loading ? <div className="shim h-8 w-16 mt-1" /> : (
          <p className="text-3xl font-black mt-1" style={{ color: urgent && value > 0 ? color : '#0B1D3A' }}>{value}</p>
        )}
        {urgent && value > 0 && <p className="text-xs font-bold mt-0.5 animate-pulse" style={{ color }}>Needs attention!</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const stats = data?.stats;
  const mfgs = data?.recentManufacturers ?? [];
  const enqs = data?.recentEnquiries ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Welcome back. Here's your platform overview.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Manufacturers" value={stats?.totalManufacturers??0} icon={Factory} color="#0B1D3A" bg="#E8EDF4" loading={isLoading} />
        <StatCard label="Pending Approvals" value={stats?.pendingApprovals??0} icon={ClipboardCheck} color="#D48A0F" bg="#FFF4DC" loading={isLoading} urgent />
        <StatCard label="Active Manufacturers" value={stats?.activeManufacturers??0} icon={CheckCircle2} color="#16A34A" bg="#EDFAF4" loading={isLoading} />
        <StatCard label="Total Enquiries" value={stats?.totalEnquiries??0} icon={MessageSquare} color="#7C3AED" bg="#F5F3FF" loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="admin-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2" style={{ color: '#0B1D3A' }}>
              <Factory className="w-4 h-4" style={{ color: '#F5A623' }} />Recent Signups
            </h2>
            <Link href="/admin/manufacturers" className="text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all" style={{ color: '#F5A623' }}>View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="space-y-3">
            {isLoading ? Array(4).fill(0).map((_,i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl" style={{ background:'#F8F9FC' }}>
                <div className="shim w-9 h-9 rounded-lg" /><div className="flex-1 space-y-2"><div className="shim h-3 w-2/3" /><div className="shim h-3 w-1/2" /></div>
              </div>
            )) : mfgs.map((m:any) => (
              <Link key={m.id} href={`/admin/manufacturers/${m.id}`}>
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-orange-50 transition-all cursor-pointer" style={{ border:'1px solid #EEF1F6' }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:'#E8EDF4' }}>
                    <Building2 className="w-4 h-4" style={{ color:'#0B1D3A' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold truncate" style={{ color:'#0B1D3A' }}>{m.companyName}</p>
                      <span className={`badge ${BDG[m.status]||'badge-new'} flex-shrink-0`}>{LBLS[m.status]}</span>
                    </div>
                    <p className="text-xs mt-0.5 truncate" style={{ color:'#9AA3B5' }}>{m.contactPerson} · {m.location}</p>
                  </div>
                  <span className="text-xs flex-shrink-0" style={{ color:'#9AA3B5' }}>{safeFormat(m.createdAt, 'MMM d')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2" style={{ color:'#0B1D3A' }}>
              <MessageSquare className="w-4 h-4" style={{ color:'#F5A623' }} />Recent Enquiries
            </h2>
            <Link href="/admin/enquiries" className="text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all" style={{ color:'#F5A623' }}>View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="space-y-3">
            {isLoading ? Array(4).fill(0).map((_,i) => (
              <div key={i} className="p-3 rounded-xl" style={{ background:'#F8F9FC' }}><div className="shim h-3 w-3/4 mb-2" /><div className="shim h-3 w-1/2" /></div>
            )) : enqs.map((e:any) => (
              <Link key={e.id} href={`/admin/enquiries/${e.id}`}>
                <div className="p-3 rounded-xl hover:bg-orange-50 transition-all cursor-pointer" style={{ border:'1px solid #EEF1F6' }}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold truncate" style={{ color:'#0B1D3A' }}>{e.requirement}</p>
                    <span className={`badge ${BDG[e.status]||'badge-new'} flex-shrink-0`}>{LBLS[e.status]}</span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color:'#9AA3B5' }}>{e.buyer?.user?.name??e.buyerName??'Guest'}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {e.category && <span className="tag">{e.category.name}</span>}
                    <span className="text-xs ml-auto" style={{ color:'#9AA3B5' }}>{safeFormat(e.createdAt, 'MMM d')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-card" style={{ background:'#0B1D3A' }}>
        <h2 className="font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" style={{ color:'#F5A623' }} />Platform Activity
        </h2>
        <div className="grid grid-cols-3 gap-6">
          {[
            { label:'New Enquiries Today', value: stats?.newEnquiriesToday??0, icon: TrendingUp, color:'#2ECC71', urgent: false },
            { label:'Pending Approvals', value: stats?.pendingApprovals??0, icon: Clock, color:'#F5A623', urgent: true },
            { label:'Active Manufacturers', value: stats?.activeManufacturers??0, icon: CheckCircle2, color:'#00BCD4', urgent: false },
          ].map(({ label, value, icon: Icon, color, urgent }) => (
            <div key={label} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative" style={{ background:`${color}20` }}>
                <Icon className="w-5 h-5" style={{ color }} />
                {urgent && value > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping" style={{ background: color, opacity:.7 }} />}
              </div>
              <div>
                <p className="text-2xl font-black" style={{ color: urgent && value > 0 ? color : 'white' }}>{value}</p>
                <p className="text-xs mt-0.5" style={{ color:'rgba(255,255,255,.5)' }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
