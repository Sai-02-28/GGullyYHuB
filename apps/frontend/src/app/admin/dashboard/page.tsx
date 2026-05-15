'use client';
import Link from 'next/link';
import { useDashboard } from '@/hooks/useApi';
import { 
  Factory, ClipboardCheck, CheckCircle2, MessageSquare, 
  TrendingUp, Clock, ArrowRight, Building2, 
  IndianRupee, Activity, ShieldCheck, Target, 
  Layers, Users, Zap, Briefcase
} from 'lucide-react';
import { format } from 'date-fns';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const safeFormat = (d: any, fmt: string) => { 
  try { return d ? format(new Date(d), fmt) : '—'; } 
  catch { return '—'; } 
};

const BDG: Record<string, string> = { 
  PENDING:'badge-pending', APPROVED:'badge-approved', REJECTED:'badge-rejected', 
  NEW:'badge-new', MATCHED:'badge-matched', IN_PROGRESS:'badge-inprogress', CLOSED:'badge-closed' 
};

const LBLS: Record<string, string> = { 
  PENDING:'PENDING', APPROVED:'APPROVED', REJECTED:'REJECTED', 
  NEW:'NEW', MATCHED:'MATCHED', IN_PROGRESS:'IN PROGRESS', CLOSED:'CLOSED' 
};

function StatCard({ label, value, icon: Icon, color, bg, loading, urgent }: any) {
  return (
    <div 
      className="admin-stat group" 
      style={{ 
        border: urgent && value > 0 ? `1.5px solid ${ACCENT}` : `1px solid ${BORDER}`,
        padding: '24px', position: 'relative', overflow: 'hidden'
      }}
    >
      {urgent && value > 0 && (
        <div className="absolute top-0 left-0 right-0 h-1 animate-pulse" style={{ background: ACCENT }} />
      )}
      <div className="flex items-start justify-between">
        <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110" style={{ background: bg }}>
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
        {urgent && value > 0 && (
          <span className="flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-[#FEF2F2] text-[#EF4444] border border-[#FECACA]">
            <Activity size={10} className="animate-pulse" /> Action Needed
          </span>
        )}
      </div>
      <div className="mt-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#9AA3B5] mb-2">{label}</p>
        {loading ? (
          <div className="shim h-10 w-24" />
        ) : (
          <p className="text-3xl font-black text-[#0B1D3A] tracking-tight">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const stats = data?.stats;
  const mfgs = data?.recentManufacturers ?? [];
  const enqs = data?.recentEnquiries ?? [];

  if (isLoading && !data) return <BrandedLoader message="ACCESSING GLOBAL OPERATIONS DATA..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Mission Control</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Real-time overview of manufacturing demand and partner operations.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} color={CYAN} className="animate-pulse" />
            <span style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em' }}>System Health: Optimal</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Total Manufacturers" value={stats?.totalManufacturers??0} icon={Factory} color={NAV_BG} bg="#E8EDF4" loading={isLoading} />
        <StatCard label="Pending Approvals" value={stats?.pendingApprovals??0} icon={ClipboardCheck} color={ACCENT} bg={`${ACCENT}10`} loading={isLoading} urgent />
        <StatCard label="Active Fleet" value={stats?.activeManufacturers??0} icon={CheckCircle2} color="#16A34A" bg="#EDFAF4" loading={isLoading} />
        <StatCard label="Market Demand" value={stats?.totalEnquiries??0} icon={MessageSquare} color="#7C3AED" bg="#F5F3FF" loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recent Signups */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div style={{ padding: '24px 32px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Users size={16} color={ACCENT} /> Recent Partner Registration
            </h2>
            <Link href="/admin/manufacturers" style={{ fontSize: 11, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.05em', textDecoration: 'none' }}>
              View All <ArrowRight size={12} style={{ display: 'inline', marginLeft: 4 }} />
            </Link>
          </div>
          <div style={{ padding: '8px 0' }}>
            {mfgs.map((m:any) => (
              <Link key={m.id} href={`/admin/manufacturers/${m.id}`} style={{ textDecoration: 'none' }}>
                <div style={{ padding: '16px 32px', borderBottom: `1px solid ${BORDER}`, transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 20 }} className="hover:bg-[#F8F9FC]">
                  <div style={{ width: 40, height: 40, background: '#E8EDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Building2 size={18} color={NAV_BG} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                      <p style={{ fontSize: 15, fontWeight: 800, color: NAV_BG, margin: 0 }} className="truncate">{m.companyName}</p>
                      <span className={`badge ${BDG[m.status]||'badge-new'}`} style={{ fontSize: 9 }}>{LBLS[m.status]}</span>
                    </div>
                    <p style={{ fontSize: 12, color: MUTED, fontWeight: 600, margin: 0 }} className="truncate">{m.contactPerson} · {m.location}</p>
                  </div>
                  <span style={{ fontSize: 11, color: MUTED, fontWeight: 800, whiteSpace: 'nowrap' }}>{safeFormat(m.createdAt, 'MMM d')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="admin-card" style={{ padding: 0 }}>
          <div style={{ padding: '24px 32px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Layers size={16} color={ACCENT} /> Market Requirements
            </h2>
            <Link href="/admin/enquiries" style={{ fontSize: 11, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.05em', textDecoration: 'none' }}>
              View All <ArrowRight size={12} style={{ display: 'inline', marginLeft: 4 }} />
            </Link>
          </div>
          <div style={{ padding: '8px 0' }}>
            {enqs.map((e:any) => (
              <Link key={e.id} href={`/admin/enquiries/${e.id}`} style={{ textDecoration: 'none' }}>
                <div style={{ padding: '16px 32px', borderBottom: `1px solid ${BORDER}`, transition: 'all 0.2s' }} className="hover:bg-[#F8F9FC]">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <p style={{ fontSize: 15, fontWeight: 800, color: NAV_BG, margin: 0 }} className="truncate">{e.requirement}</p>
                    <span className={`badge ${BDG[e.status]||'badge-new'}`} style={{ fontSize: 9 }}>{LBLS[e.status]}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <p style={{ fontSize: 12, color: MUTED, fontWeight: 700, margin: 0 }}>{e.buyer?.user?.name??e.buyerName??'Guest Buyer'}</p>
                      {e.category && (
                        <span style={{ fontSize: 9, fontWeight: 900, background: '#E8EDF4', color: NAV_BG, padding: '2px 8px' }}>{e.category.name}</span>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: MUTED, fontWeight: 800 }}>{safeFormat(e.createdAt, 'MMM d')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Health & Intelligence Banner */}
      <div 
        className="admin-card" 
        style={{ 
          background: NAV_BG, border: `1px solid rgba(245,166,35,0.3)`, padding: '32px 40px',
          backgroundImage: 'linear-gradient(45deg, rgba(245,166,35,0.05) 0%, transparent 100%)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 12 }}>
              <Zap size={20} color={ACCENT} /> Market Intelligence Hub
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginTop: 4 }}>Strategic oversight and category performance metrics.</p>
          </div>
          <Link href="/admin/marketplace-intelligence" style={{ fontSize: 11, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none', border: `1px solid ${ACCENT}`, padding: '8px 20px' }} className="hover:bg-[#F5A623] hover:text-[#0B1D3A] transition-all">
            Access Intelligence Matrix
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { label:'Demand Index', value: stats?.newEnquiriesToday??0, icon: TrendingUp, color:'#2ECC71', sub: 'New Enquiries Today' },
            { label:'Total Pipeline', value: stats?.totalPipeline ? (stats.totalPipeline >= 100000 ? `₹${(stats.totalPipeline/100000).toFixed(1)}L` : `₹${stats.totalPipeline.toLocaleString()}`) : '₹0', icon: IndianRupee, color: CYAN, sub: 'Est. Marketplace Value' },
            { label:'Quote Velocity', value: stats?.avgQuoteVelocity ? `${stats.avgQuoteVelocity}h` : '—', icon: Clock, color: ACCENT, sub: 'Avg. Response Time' },
          ].map(({ label, value, icon: Icon, color, sub }: any) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.05)', border: `1px solid rgba(255,255,255,0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={24} color={color} />
              </div>
              <div>
                <p style={{ fontSize: 28, fontWeight: 900, color: SURFACE, margin: 0, lineHeight: 1 }}>{value}</p>
                <p style={{ fontSize: 10, fontWeight: 900, color: color, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 6, marginBottom: 2 }}>{label}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: 600, margin: 0 }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
