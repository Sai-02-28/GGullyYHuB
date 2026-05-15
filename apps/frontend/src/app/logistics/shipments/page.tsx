'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { 
  Truck, MapPin, Weight, Calendar, Send, X, 
  ChevronRight, ArrowRight, Package, Box, Info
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

const TYPE_COLORS: Record<string, string> = {
  FULL_TRUCK: '#3B82F6', 
  PART_TRUCK: '#8B5CF6', 
  COURIER: '#10B981',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#9AA3B5', 
  QUOTED: '#3B82F6', 
  BOOKED: '#8B5CF6',
  PICKED: '#F59E0B', 
  IN_TRANSIT: '#00BCD4', 
  DELIVERED: '#10B981', 
  CANCELLED: '#EF4444',
};

/* ─── Quote Modal ───────────────────────────────────────────────────── */
function QuoteModal({ shipment, onClose, onSubmit }: { shipment: any; onClose: () => void; onSubmit: (d: any) => void }) {
  const [form, setForm] = useState({ amount: '', estimatedDays: '', notes: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ amount: parseFloat(form.amount), estimatedDays: form.estimatedDays ? parseInt(form.estimatedDays) : undefined, notes: form.notes });
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(11,29,58,0.6)', backdropFilter: 'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding: 20 }}>
      <div style={{ background: SURFACE, width:'100%', maxWidth:500, boxShadow:'0 24px 80px rgba(0,0,0,.3)', position: 'relative' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background: CYAN }} />
        
        <div style={{ padding:'24px 32px', borderBottom:`1px solid ${BORDER}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <h2 style={{ fontSize:18, fontWeight:900, color: NAV_BG }}>Submit Transport Quote</h2>
            <p style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>Secure this freight by providing your best competitive bid.</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: MUTED }}><X size={20} /></button>
        </div>

        <div style={{ padding:'16px 32px', background:'#F8F9FC', borderBottom:`1px solid ${BORDER}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize:10, fontWeight:900, color: TYPE_COLORS[shipment.type] || MUTED, background: `${TYPE_COLORS[shipment.type]}15`, padding: '2px 8px', letterSpacing: '0.05em' }}>
              {shipment.type?.replace('_',' ')}
            </span>
          </div>
          <div style={{ fontSize:15, fontWeight:700, color: NAV_BG, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{shipment.origin}</span>
            <ArrowRight size={14} color={MUTED} />
            <span>{shipment.destination}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Quote Amount (₹)</label>
              <input 
                className="inp" type="number" min="1" value={form.amount} 
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} 
                placeholder="0.00"
                style={{ fontSize: 16, fontWeight: 700 }}
                required 
              />
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Est. Delivery (Days)</label>
              <input 
                className="inp" type="number" min="1" value={form.estimatedDays} 
                onChange={e => setForm(f => ({ ...f, estimatedDays: e.target.value }))} 
                placeholder="e.g. 3"
                style={{ fontSize: 16, fontWeight: 700 }}
              />
            </div>
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Additional Notes</label>
            <textarea 
              className="inp inp-area" rows={3} value={form.notes} 
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} 
              placeholder="Specify vehicle details, insurance coverage, or special terms..." 
            />
          </div>
          <div style={{ display:'flex', gap:12 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex:1, fontWeight: 800 }}>Cancel</button>
            <button type="submit" disabled={!form.amount || loading} className="btn" style={{ flex:2, background: CYAN, color:'#fff', border:'none', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontWeight: 800 }}>
              <Send size={15} /> {loading ? 'Submitting...' : 'Send Quote Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Page Component ───────────────────────────────────────────────── */
export default function LogisticsShipments() {
  const [tab, setTab] = useState<'available'|'mine'>('available');
  const [quoting, setQuoting] = useState<any>(null);
  const qc = useQueryClient();

  const { data: available, isLoading: loadingA } = useQuery({
    queryKey: ['logistics-available'], 
    queryFn: () => logisticsApi.availableShipments(), 
    retry: 1,
  });
  const { data: mine, isLoading: loadingM } = useQuery({
    queryKey: ['logistics-mine'], 
    queryFn: () => logisticsApi.myShipments(), 
    retry: 1,
  });

  const loading = loadingA || loadingM;
  if (loading) return <BrandedLoader message="FETCHING SHIPMENT MATRIX..." />;

  const handleQuote = async (shipmentId: string, data: any) => {
    await logisticsApi.submitQuote(shipmentId, data);
    qc.invalidateQueries({ queryKey: ['logistics-available'] });
    qc.invalidateQueries({ queryKey: ['logistics-mine'] });
    qc.invalidateQueries({ queryKey: ['logistics-dashboard'] });
  };

  const items = tab === 'available' ? (available?.data || []) : (mine?.data || []);

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Shipments', href: '/logistics/shipments' }]} customRoot={{ label: 'Logistics', href: '/logistics/dashboard' }} />
      
      <div style={{ marginBottom:32, display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Shipment Center</h1>
          <p style={{ color: MUTED, fontSize:15 }}>Manage available requests and monitor your active freight pipeline.</p>
        </div>
        
        {/* Tab Switcher */}
        <div style={{ display:'flex', background: '#EEF1F6', padding: 4, gap: 2 }}>
          {[
            { id: 'available', label: 'Available Freight', count: available?.total ?? 0 },
            { id: 'mine', label: 'My Pipeline', count: mine?.total ?? 0 }
          ].map(t => (
            <button 
              key={t.id} 
              onClick={() => setTab(t.id as any)}
              style={{
                padding: '8px 16px', border: 'none', fontSize: 12, fontWeight: 800,
                textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer',
                background: tab === t.id ? SURFACE : 'transparent',
                color: tab === t.id ? NAV_BG : MUTED,
                transition: 'all 0.2s'
              }}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {!items.length ? (
        <div style={{ textAlign:'center', padding:'80px 20px', background: SURFACE, border: `1px solid ${BORDER}` }}>
          <div style={{ width: 64, height: 64, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Box size={32} color={MUTED} style={{ opacity: 0.3 }} />
          </div>
          <h3 style={{ fontSize:18, fontWeight:900, color: NAV_BG, marginBottom:8 }}>No matching shipments found</h3>
          <p style={{ color: MUTED, fontSize:14, maxWidth: 400, margin: '0 auto' }}>
            {tab === 'available' 
              ? 'There are currently no new shipment requests matching your profile. Please check back later.' 
              : 'Your active pipeline is currently empty. Start by quoting on available requests.'}
          </p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:16 }}>
          {items.map((s: any) => {
            const myQuote = s.quotes?.[0];
            const typeColor = TYPE_COLORS[s.type] || MUTED;
            const statusColor = STATUS_COLORS[s.status] || MUTED;
            
            return (
              <div key={s.id} style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 0, overflow: 'hidden', transition: 'all 0.2s' }} className="group hover:shadow-lg hover:border-cyan-200">
                <div style={{ display:'flex', gap:0 }}>
                  {/* Status Indicator Strip */}
                  <div style={{ width: 6, background: statusColor }} />
                  
                  <div style={{ flex:1, padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                        <span style={{ fontSize:10, fontWeight:900, color: typeColor, background: `${typeColor}10`, padding: '3px 10px', letterSpacing: '0.06em' }}>
                          {s.type?.replace('_', ' ')}
                        </span>
                        <span style={{ fontSize:10, fontWeight:900, color: statusColor, background: `${statusColor}10`, padding: '3px 10px', letterSpacing: '0.06em' }}>
                          {s.status}
                        </span>
                        {s.quotes?.length > 0 && tab === 'available' && (
                          <span style={{ fontSize:11, fontWeight: 700, color: MUTED, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Info size={12} /> {s.quotes.length} total bids
                          </span>
                        )}
                      </div>

                      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', marginBottom: 2 }}>Origin</p>
                          <p style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>{s.origin}</p>
                        </div>
                        <div style={{ padding: '0 12px', marginTop: 14 }}>
                          <ArrowRight size={20} color={BORDER} />
                        </div>
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', marginBottom: 2 }}>Destination</p>
                          <p style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>{s.destination}</p>
                        </div>
                      </div>

                      <div style={{ display:'flex', flexWrap:'wrap', gap:24 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Weight size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Weight</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{s.weight ? `${s.weight} kg` : '—'}</p>
                          </div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Calendar size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Pickup Date</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{s.pickupDate ? new Date(s.pickupDate).toLocaleDateString('en-IN') : 'Flexible'}</p>
                          </div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Truck size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Tracking</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{s.trackingEnabled ? 'Real-time' : 'Standard'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ flexShrink:0, textAlign:'right', paddingLeft: 40, borderLeft: `1px solid ${BORDER}` }}>
                      {tab === 'mine' && myQuote ? (
                        <div style={{ minWidth:160 }}>
                          <p style={{ fontSize:10, color: CYAN, fontWeight:900, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Your Bid</p>
                          <p style={{ fontSize:28, fontWeight:900, color: NAV_BG }}>₹{myQuote.amount.toLocaleString()}</p>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                            <span style={{ fontSize:11, fontWeight: 700, color: MUTED }}>{myQuote.estimatedDays} days</span>
                            {myQuote.isSelected && <span style={{ fontSize:11, fontWeight:900, color:'#10B981' }}>● SELECTED</span>}
                          </div>
                        </div>
                      ) : tab === 'available' && s.status !== 'CANCELLED' ? (
                        <button 
                          onClick={() => setQuoting(s)} 
                          className="btn" 
                          style={{ 
                            background: CYAN, color:'#fff', border:'none', 
                            display:'flex', alignItems:'center', gap:8, 
                            padding: '12px 24px', fontWeight: 800 
                          }}
                        >
                          <Send size={16} /> Submit Bid
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {quoting && (
        <QuoteModal
          shipment={quoting}
          onClose={() => setQuoting(null)}
          onSubmit={(d) => handleQuote(quoting.id, d)}
        />
      )}
    </div>
  );
}
