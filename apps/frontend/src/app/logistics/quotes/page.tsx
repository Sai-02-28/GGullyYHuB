'use client';
import { useQuery } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { 
  Package, CheckCircle2, Truck, TrendingUp, 
  IndianRupee, ArrowRight, Clock, Box
} from 'lucide-react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623';
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

export default function LogisticsQuotes() {
  const { data, isLoading: loading } = useQuery({
    queryKey: ['logistics-mine'],
    queryFn: () => logisticsApi.myShipments(),
    refetchInterval: 30000,
  });

  if (loading) return <BrandedLoader message="ACCESSING QUOTE REPOSITORY..." />;

  const shipments: any[] = data?.data || [];
  const allQuotes = shipments.flatMap(s => (s.quotes || []).map((q: any) => ({ ...q, shipment: s })));
  const accepted = allQuotes.filter(q => q.isSelected);
  const totalRevenue = accepted.filter(q => q.shipment.status === 'DELIVERED').reduce((sum: number, q: any) => sum + q.amount, 0);

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'My Quotes', href: '/logistics/quotes' }]} customRoot={{ label: 'Logistics', href: '/logistics/dashboard' }} />
      
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Quote Management</h1>
        <p style={{ color: MUTED, fontSize:15 }}>Review your bid history and track commercial performance.</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24, marginBottom:40 }}>
        {[
          { label:'Total Bids Sent', value:allQuotes.length, icon: Package, color: NAV_BG, bg: '#E8EDF4' },
          { label:'Contract Wins', value:accepted.length, icon: CheckCircle2, color: '#10B981', bg: '#F0FDF4' },
          { label:'Delivered Value', value:`₹${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: CYAN, bg: '#E0F7FA' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 56, height: 56, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={24} color={color} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>{label}</p>
              <p style={{ fontSize: 26, fontWeight: 900, color: NAV_BG }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {!allQuotes.length ? (
        <div style={{ textAlign:'center', padding:'80px 20px', background: SURFACE, border: `1px solid ${BORDER}` }}>
          <div style={{ width: 64, height: 64, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Box size={32} color={MUTED} style={{ opacity: 0.3 }} />
          </div>
          <h3 style={{ fontSize:18, fontWeight:900, color: NAV_BG, marginBottom:8 }}>No active bids</h3>
          <p style={{ color: MUTED, fontSize:14, maxWidth: 400, margin: '0 auto' }}>
            You haven't submitted any quotes yet. Explore the Shipment Center to find available freight.
          </p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {allQuotes.map((q: any) => (
            <div key={q.id} style={{ background: SURFACE, border: `1px solid ${q.isSelected ? CYAN : BORDER}`, padding: 0, overflow: 'hidden', position: 'relative' }}>
              {q.isSelected && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: CYAN }} />}
              
              <div style={{ padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{ fontSize: 15, fontWeight: 900, color: NAV_BG, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span>{q.shipment.origin}</span>
                      <ArrowRight size={14} color={MUTED} />
                      <span>{q.shipment.destination}</span>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 900, background: '#F8F9FC', color: MUTED, padding: '2px 8px', letterSpacing: '0.05em' }}>
                      {q.shipment.type.replace('_',' ')}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color={MUTED} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: MUTED }}>{q.estimatedDays || '—'} Day Lead</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Truck size={14} color={MUTED} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: MUTED }}>{q.shipment.status}</span>
                    </div>
                  </div>

                  {q.notes && (
                    <div style={{ marginTop: 12, padding: '8px 12px', background: '#F8F9FC', fontSize: 12, color: MUTED, borderLeft: `2px solid ${BORDER}` }}>
                      {q.notes}
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', paddingLeft: 40, borderLeft: `1px solid ${BORDER}` }}>
                  <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', marginBottom: 4 }}>Quote Value</p>
                  <p style={{ fontSize: 24, fontWeight: 900, color: NAV_BG }}>₹{q.amount.toLocaleString()}</p>
                  {q.isSelected && (
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                      <CheckCircle2 size={14} color="#10B981" />
                      <span style={{ fontSize: 11, fontWeight: 900, color: '#10B981', textTransform: 'uppercase' }}>Selected Bid</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
