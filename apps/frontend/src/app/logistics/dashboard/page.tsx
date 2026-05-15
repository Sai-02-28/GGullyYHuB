'use client';
import { useQuery } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import Link from 'next/link';
import {
  Truck, Package, CheckCircle2, IndianRupee, ArrowRight,
  MapPin, TrendingUp, User, MessageSquare, LogOut, Bell, Settings,
  Building2, AlertCircle, Globe, Activity
} from 'lucide-react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { useAuth } from '@/store/auth';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623';
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const BG       = '#F4F6FB';
const TEXT     = '#0B1D3A';
const MUTED    = '#9AA3B5';

const TRACK_COLORS: Record<string, string> = {
  PENDING: '#9AA3B5', QUOTED: '#3B82F6', BOOKED: '#8B5CF6',
  PICKED: '#F59E0B', IN_TRANSIT: '#00BCD4', DELIVERED: '#10B981', CANCELLED: '#EF4444',
};

function StatCard({ label, value, icon: Icon, color, bg, urgent }: any) {
  return (
    <div style={{
      background: SURFACE, border: urgent && value > 0 ? `1.5px solid ${color}50` : `1px solid ${BORDER}`,
      padding: '24px', display: 'flex', alignItems: 'center', gap: 20,
      position: 'relative', overflow: 'hidden', flex: 1,
    }}>
      {urgent && value > 0 && (
        <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background: color, animation: 'pulse 2s infinite' }} />
      )}
      <div style={{ width: 48, height: 48, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', color: MUTED, marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 28, fontWeight: 900, color: urgent && value > 0 ? color : TEXT, lineHeight: 1 }}>{value}</p>
      </div>
    </div>
  );
}

function ShipmentRow({ s, showQuote }: { s: any; showQuote?: boolean }) {
  const statusColor = TRACK_COLORS[s.status] || MUTED;
  const myQuote = s.quotes?.[0];
  return (
    <div style={{ padding: '20px 24px', borderBottom: `1px solid ${BG}`, display: 'flex', alignItems: 'center', gap: 16 }} className="hover:bg-[#F8F9FC] transition-colors">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: 10, fontWeight: 900, color: statusColor, background: `${statusColor}15`, padding: '2px 8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{s.status}</span>
          <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>{s.type?.replace(/_/g, ' ')}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: TEXT }}>
          <MapPin size={14} color={MUTED} />
          <span style={{ fontWeight: 800 }}>{s.origin}</span>
          <span style={{ color: '#D8DDE8' }}>→</span>
          <span style={{ fontWeight: 800 }}>{s.destination}</span>
          {s.weight && <span style={{ color: MUTED, marginLeft: 4, fontWeight: 600 }}>({s.weight} kg)</span>}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        {myQuote && (
          <span style={{ fontSize: 15, fontWeight: 900, color: TEXT }}>₹{myQuote.amount.toLocaleString()}</span>
        )}
        {showQuote ? (
          <Link href={`/logistics/shipments/${s.id}`} style={{ 
            fontSize: 11, fontWeight: 900, color: CYAN, textDecoration: 'none', 
            display: 'flex', alignItems: 'center', gap: 6, border: `1px solid ${CYAN}`,
            padding: '6px 12px', textTransform: 'uppercase'
          }}>
            Quote <ArrowRight size={14} />
          </Link>
        ) : (
          s.trackingLogs?.[0] && (
            <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>{new Date(s.trackingLogs[0].timestamp).toLocaleDateString('en-IN')}</span>
          )
        )}
      </div>
    </div>
  );
}

export default function LogisticsDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['logistics-dashboard'],
    queryFn: () => logisticsApi.dashboard(),
    retry: 1,
  });

  if (isLoading) return <BrandedLoader message="SYNCING LOGISTICS MATRIX..." />;

  const stats    = data?.stats    || {};
  const provider = data?.provider || {};

  const readinessScore = provider.onboardingReadinessScore ?? 0;
  const isReady        = readinessScore === 100;

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>

      {/* Welcome Banner */}
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>
            Welcome back, {provider.contactPerson?.split(' ')[0] || 'Partner'} 👋
          </h1>
          <p style={{ color: MUTED, fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={16} color={CYAN} /> {provider.companyName || 'Logistics Partner'} · {provider.location || 'India'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ background: '#fff', border: `1px solid ${BORDER}`, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={16} color={CYAN} className="animate-pulse" />
            <span style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fleet Status: Active</span>
          </div>
        </div>
      </div>

      {/* Readiness Alert */}
      {!isReady && (
        <div style={{
          background: '#FFFBEB', border: '1px solid #FDE68A',
          padding: '20px 24px', marginBottom: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderLeft: `4px solid ${ACCENT}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 48, height: 48, background: ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={24} color={NAV_BG} />
            </div>
            <div>
              <p style={{ fontSize: 15, fontWeight: 900, color: '#92400E', marginBottom: 2 }}>Profile Verification Incomplete</p>
              <p style={{ fontSize: 13, color: '#B45309', fontWeight: 600 }}>
                Your current readiness score is <b>{readinessScore}%</b>. Complete all verification steps to unlock the full marketplace.
              </p>
            </div>
          </div>
          <Link href="/logistics/profile" style={{
            background: NAV_BG, color: '#fff', padding: '12px 24px',
            fontSize: 12, fontWeight: 900, textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 10, textTransform: 'uppercase'
          }}>
            Complete Setup <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Stat Matrix */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 40 }}>
        <StatCard label="Total Quotes"      value={stats.total     ?? 0} icon={Package}     color="#3B82F6" bg="#EFF6FF" />
        <StatCard label="Active Shipments"  value={stats.active    ?? 0} icon={Truck}       color={CYAN}   bg="#E0F7FA" urgent={stats.active > 0} />
        <StatCard label="Delivered"         value={stats.delivered ?? 0} icon={CheckCircle2} color="#10B981" bg="#ECFDF5" />
        <StatCard label="Total Revenue"     value={`₹${(stats.revenue ?? 0).toLocaleString()}`} icon={IndianRupee} color={ACCENT} bg="#FFFBEB" />
      </div>

      {/* Operation Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 340px', gap: 32 }}>

        {/* Column 1: Market Requests */}
        <section style={{ background: SURFACE, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          <div style={{ padding: '20px 32px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFBFE' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Globe size={18} color={CYAN} />
              <h2 style={{ fontSize: 14, fontWeight: 900, color: TEXT, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Market Requests</h2>
            </div>
            <Link href="/logistics/shipments" style={{ fontSize: 11, color: CYAN, fontWeight: 900, textDecoration: 'none', textTransform: 'uppercase' }}>
              Find More →
            </Link>
          </div>
          {!data?.availableShipments?.length ? (
            <div style={{ padding: 64, textAlign: 'center', color: MUTED }}>
              <Truck size={40} style={{ margin: '0 auto 16px', opacity: 0.1 }} />
              <p style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>No New Requests</p>
            </div>
          ) : (
            data.availableShipments.map((s: any) => <ShipmentRow key={s.id} s={s} showQuote />)
          )}
        </section>

        {/* Column 2: Active Operations */}
        <section style={{ background: SURFACE, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          <div style={{ padding: '20px 32px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFBFE' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Truck size={18} color="#10B981" />
              <h2 style={{ fontSize: 14, fontWeight: 900, color: TEXT, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Active Fleet</h2>
            </div>
            <Link href="/logistics/quotes" style={{ fontSize: 11, color: CYAN, fontWeight: 900, textDecoration: 'none', textTransform: 'uppercase' }}>
              All Shipments →
            </Link>
          </div>
          {!data?.recentShipments?.length ? (
            <div style={{ padding: 64, textAlign: 'center', color: MUTED }}>
              <Package size={40} style={{ margin: '0 auto 16px', opacity: 0.1 }} />
              <p style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>No Active Shipments</p>
            </div>
          ) : (
            data.recentShipments.map((s: any) => <ShipmentRow key={s.id} s={s} />)
          )}
        </section>

        {/* Column 3: Partner Stats */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          
          <div style={{ background: NAV_BG, padding: 32, border: `1px solid rgba(255,255,255,0.05)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ width: 44, height: 44, background: SURFACE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Truck size={20} color={NAV_BG} />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 900, color: '#fff', margin: 0 }}>{provider.companyName}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase' }}>{provider.operatingModel}</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { label: 'Trust Rating', value: `⭐ ${provider.rating?.toFixed(1) || '0.0'}`, color: ACCENT },
                { label: 'Fleet Level', value: provider.onboardingReadinessLevel || 'BASIC', color: CYAN },
                { label: 'Orders Completed', value: provider.totalShipments || 0, color: '#10B981' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>{item.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>

            <Link href="/logistics/profile" style={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)',
              padding: '14px', fontSize: 11, fontWeight: 900, textDecoration: 'none', 
              marginTop: 32, textTransform: 'uppercase', letterSpacing: '0.05em'
            }}>
              Update Profile
            </Link>
          </div>

          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h3 style={{ fontSize: 12, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Track Shipment', icon: MapPin, href: '/logistics/tracking' },
                { label: 'Contact Support', icon: MessageSquare, href: '/support' },
                { label: 'Fleet Settings', icon: Settings, href: '/logistics/settings' },
              ].map(action => (
                <Link key={action.label} href={action.href} style={{ 
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                  background: '#F8F9FC', color: NAV_BG, textDecoration: 'none',
                  fontSize: 13, fontWeight: 700, borderLeft: `3px solid ${CYAN}`
                }}>
                  <action.icon size={16} color={CYAN} /> {action.label}
                </Link>
              ))}
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
