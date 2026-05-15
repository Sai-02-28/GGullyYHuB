'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import { 
  IndianRupee, Clock, CheckCircle2, XCircle, 
  Package, TrendingUp, ArrowRight, Info, Box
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

const STATUS_MAP: Record<string, { label: string; bg: string; color: string; icon: any }> = {
  PENDING:  { label:'Pending Review',  bg:'#FFF4DC', color:'#F5A623', icon:Clock },
  VIEWED:   { label:'Lead Viewed',     bg:'#EFF6FF', color:'#3B82F6', icon:Clock },
  ACCEPTED: { label:'Bid Accepted',    bg:'#ECFDF5', color:'#10B981', icon:CheckCircle2 },
  REJECTED: { label:'Bid Declined',    bg:'#FEF2F2', color:'#EF4444', icon:XCircle },
  EXPIRED:  { label:'Bid Expired',     bg:'#F8F9FC', color:'#9AA3B5', icon:XCircle },
};

export default function SupplierQuotes() {
  const [filter, setFilter] = useState('ALL');
  const { data, isLoading: loading } = useQuery({
    queryKey: ['supplier-quotes'],
    queryFn: () => supplierApi.quotes(),
    retry: 1,
  });

  if (loading) return <BrandedLoader message="ACCESSING BID ARCHIVE..." />;

  const quotes: any[] = data?.data || [];
  const filtered = filter === 'ALL' ? quotes : quotes.filter(q => q.status === filter);
  const total = quotes.reduce((s, q) => s + q.amount, 0);
  const accepted = quotes.filter(q => q.status === 'ACCEPTED');

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'My Quotes', href: '/supplier/quotes' }]} customRoot={{ label: 'Supplier', href: '/supplier/dashboard' }} />
      
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Quote Performance</h1>
        <p style={{ color: MUTED, fontSize:15 }}>Track your industrial bid success and monitor commercial outcomes.</p>
      </div>

      {/* Summary Matrix */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24, marginBottom:40 }}>
        {[
          { label:'Total Bids Sent', value:quotes.length, icon: Package, color: NAV_BG, bg: '#E8EDF4' },
          { label:'Bids Accepted', value:accepted.length, icon: CheckCircle2, color: '#10B981', bg: '#F0FDF4' },
          { label:'Total Bid Value', value:`₹${total.toLocaleString()}`, icon: IndianRupee, color: ACCENT, bg: '#FFF4DC' },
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

      {/* Filter Switcher */}
      <div style={{ display:'flex', gap:2, marginBottom:24, background: '#EEF1F6', padding: 4, width: 'fit-content' }}>
        {['ALL','PENDING','VIEWED','ACCEPTED','REJECTED'].map(f => (
          <button 
            key={f} 
            onClick={() => setFilter(f)}
            style={{
              padding: '8px 16px', border: 'none', fontSize: 11, fontWeight: 800,
              textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer',
              background: filter === f ? SURFACE : 'transparent',
              color: filter === f ? NAV_BG : MUTED,
              transition: 'all 0.2s'
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <div style={{ textAlign:'center', padding:'80px 20px', background: SURFACE, border: `1px solid ${BORDER}` }}>
          <div style={{ width: 64, height: 64, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Box size={32} color={MUTED} style={{ opacity: 0.3 }} />
          </div>
          <h3 style={{ fontSize:18, fontWeight:900, color: NAV_BG, marginBottom:8 }}>No matching quotes</h3>
          <p style={{ color: MUTED, fontSize:14, maxWidth: 400, margin: '0 auto' }}>
            Your bid archive is currently empty for this filter. Submit manufacturing bids on available enquiries.
          </p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map((q: any) => {
            const s = STATUS_MAP[q.status] || STATUS_MAP.PENDING;
            const Icon = s.icon;
            
            return (
              <div key={q.id} style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 0, overflow: 'hidden', position: 'relative' }}>
                <div style={{ padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <span style={{ fontSize: 10, fontWeight: 900, background: s.bg, color: s.color, padding: '3px 10px', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon size={10} /> {s.label}
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, letterSpacing: '0.05em' }}>#{q.enquiry?.enquiryNumber}</span>
                    </div>

                    <h3 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, marginBottom: 12 }}>{q.enquiry?.requirement}</h3>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 12, fontWeight: 700, color: MUTED }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Package size={14} /> {q.enquiry?.category?.name}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Box size={14} /> Qty: {q.enquiry?.quantity} Units</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> Lead: {q.deliveryDays} Days</span>
                    </div>

                    {q.description && (
                      <div style={{ marginTop: 12, padding: '8px 12px', background: '#F8F9FC', fontSize: 12, color: MUTED, borderLeft: `2px solid ${BORDER}` }}>
                        {q.description}
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right', paddingLeft: 40, borderLeft: `1px solid ${BORDER}`, minWidth: 200 }}>
                    <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', marginBottom: 4 }}>Bid Commercials</p>
                    <p style={{ fontSize: 26, fontWeight: 900, color: NAV_BG }}>₹{q.amount.toLocaleString()}</p>
                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: MUTED }}>VALID UNTIL: {new Date(q.validUntil).toLocaleDateString('en-IN')}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: MUTED }}>SENT: {new Date(q.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
