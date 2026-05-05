'use client';
import { useQuery } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import Link from 'next/link';
import { Truck, Package, CheckCircle2, IndianRupee, ArrowRight, MapPin, TrendingUp, User, MessageSquare } from 'lucide-react';

export default function LogisticsDashboard() {
  const { data, isLoading: loading } = useQuery({
    queryKey: ['logistics-dashboard'],
    queryFn: logisticsApi.dashboard,
    retry: 1,
  });

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:400, flexDirection:'column', gap:12 }}>
      <div style={{ width:40, height:40, border:'3px solid #00BCD4', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
      <p style={{ color:'#9AA3B5', fontSize:14 }}>Loading dashboard...</p>
    </div>
  );

  const stats = data?.stats || {};
  const provider = data?.provider || {};

  const statCards = [
    { label:'Total Quotes',     value: stats.total     ?? 0, icon:Package,       color:'#3B82F6', bg:'#EFF6FF' },
    { label:'Active Shipments', value: stats.active     ?? 0, icon:Truck,         color:'#00BCD4', bg:'#E0F7FA' },
    { label:'Delivered',        value: stats.delivered  ?? 0, icon:CheckCircle2,  color:'#10B981', bg:'#ECFDF5' },
    { label:'Revenue (₹)',      value: `₹${(stats.revenue ?? 0).toLocaleString()}`, icon:IndianRupee, color:'#F59E0B', bg:'#FFFBEB' },
  ];

  const TRACK_COLORS: Record<string,string> = {
    PENDING:'#9AA3B5', QUOTED:'#3B82F6', BOOKED:'#8B5CF6',
    PICKED:'#F59E0B', IN_TRANSIT:'#00BCD4', DELIVERED:'#10B981', CANCELLED:'#EF4444',
  };

  return (
    <div>
      <div style={{ marginBottom:24, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Logistics Dashboard</h1>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>{provider.companyName || 'Your Company'} · {provider.location || 'India'}</p>
        </div>
        <Link href="/logistics/shipments" style={{ display:'flex', alignItems:'center', gap:8, background:'#00BCD4', color:'#fff', padding:'10px 20px', borderRadius:10, fontSize:14, fontWeight:700, textDecoration:'none' }}>
          <Truck size={16} /> View Shipments
        </Link>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
        {statCards.map(({ label, value, icon:Icon, color, bg }) => (
          <div key={label} style={{ background:'#fff', borderRadius:12, padding:20, border:'1px solid #EEF1F6', boxShadow:'0 1px 4px rgba(11,29,58,.06)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <div style={{ width:40, height:40, borderRadius:10, background:bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon size={18} color={color} />
              </div>
              <TrendingUp size={14} color="#10B981" />
            </div>
            <div style={{ fontSize:24, fontWeight:800, color:'#0B1D3A', marginBottom:2 }}>{value}</div>
            <div style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Shipments */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
        <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontSize:15, fontWeight:700, color:'#0B1D3A' }}>Recent Shipments</h2>
            <Link href="/logistics/shipments" style={{ fontSize:13, color:'#00BCD4', fontWeight:600, textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {!data?.recentShipments?.length ? (
            <div style={{ padding:40, textAlign:'center', color:'#9AA3B5', fontSize:14 }}>
              <Truck size={32} style={{ margin:'0 auto 8px', opacity:.4 }} />
              <p>No shipments yet. Browse available shipment requests.</p>
            </div>
          ) : (
            data.recentShipments.map((s: any) => {
              const myQuote = s.quotes?.[0];
              const lastLog = s.trackingLogs?.[0];
              const statusColor = TRACK_COLORS[s.status] || '#9AA3B5';
              return (
                <div key={s.id} style={{ padding:'14px 20px', borderBottom:'1px solid #F8F9FC' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontSize:11, fontWeight:700, color:statusColor, background:`${statusColor}15`, padding:'3px 10px', borderRadius:20 }}>{s.status}</span>
                      <span style={{ fontSize:12, color:'#9AA3B5' }}>{s.type.replace('_',' ')}</span>
                    </div>
                    {myQuote && <span style={{ fontSize:14, fontWeight:700, color:'#0B1D3A' }}>₹{myQuote.amount.toLocaleString()}</span>}
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:'#5A6680' }}>
                    <MapPin size={13} color="#9AA3B5" />
                    <span>{s.origin}</span>
                    <span style={{ color:'#D8DDE8' }}>→</span>
                    <span>{s.destination}</span>
                  </div>
                  {lastLog && (
                    <div style={{ fontSize:12, color:'#9AA3B5', marginTop:4 }}>
                      Last update: {lastLog.location || lastLog.status} · {new Date(lastLog.timestamp).toLocaleDateString('en-IN')}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Quick actions */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ background:'linear-gradient(135deg,#0B2A4A,#103A60)', borderRadius:12, padding:24 }}>
            <h3 style={{ color:'#fff', fontSize:15, fontWeight:700, marginBottom:16 }}>Quick Actions</h3>
            {[
              { label:'Update Shipment Tracking', href:'/logistics/tracking', icon:MapPin },
              { label:'Complete Your Profile', href:'/logistics/profile', icon:User },
              { label:'Raise a Support Ticket', href:'/logistics/tickets', icon:MessageSquare },
            ].map(({ label, href, icon:Icon }) => (
              <Link key={href} href={href} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:8, background:'rgba(255,255,255,.07)', color:'#fff', textDecoration:'none', fontSize:13, fontWeight:600, marginBottom:8, transition:'background .15s' }}>
                <Icon size={15} color="#00BCD4" /> {label} <ArrowRight size={13} style={{ marginLeft:'auto', opacity:.5 }} />
              </Link>
            ))}
          </div>

          <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:20 }}>
            <h3 style={{ fontSize:14, fontWeight:700, color:'#0B1D3A', marginBottom:12 }}>Provider Details</h3>
            <div style={{ fontSize:13, color:'#5A6680', lineHeight:2 }}>
              <div>⭐ Rating: <strong>{provider.rating?.toFixed(1) || '—'}</strong></div>
              <div>📦 Total Shipments: <strong>{provider.totalShipments || 0}</strong></div>
              <div>🗺️ Areas: <strong>{(provider.serviceAreas || []).join(', ') || '—'}</strong></div>
              <div>🚚 Vehicles: <strong>{(provider.vehicleTypes || []).join(', ') || '—'}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
