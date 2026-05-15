'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { 
  MapPin, Clock, CheckCircle2, Truck, Package, Plus,
  X, Search, Filter, ArrowRight, History, 
  Navigation, Check, AlertCircle, Info
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

const STATUSES = ['PENDING','QUOTED','BOOKED','PICKED','IN_TRANSIT','DELIVERED'] as const;

const STATUS_MAP: Record<string, any> = {
  PENDING: { label: 'PENDING', color: MUTED, bg: '#F8F9FC', icon: Clock },
  QUOTED: { label: 'QUOTED', color: '#3B82F6', bg: '#3B82F610', icon: Package },
  BOOKED: { label: 'BOOKED', color: '#8B5CF6', bg: '#8B5CF610', icon: CheckCircle2 },
  PICKED: { label: 'PICKED', color: ACCENT, bg: `${ACCENT}10`, icon: Package },
  IN_TRANSIT: { label: 'IN TRANSIT', color: CYAN, bg: `${CYAN}10`, icon: Truck },
  DELIVERED: { label: 'DELIVERED', color: '#10B981', bg: '#10B98110', icon: CheckCircle2 },
  CANCELLED: { label: 'CANCELLED', color: '#EF4444', bg: '#EF444410', icon: X },
};

function UpdateModal({ shipment, onClose, onUpdate }: { shipment: any; onClose: () => void; onUpdate: (d: any) => void }) {
  const [form, setForm] = useState({ status: shipment.status, location: '', notes: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try { await onUpdate(form); onClose(); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(11,29,58,0.8)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background: SURFACE, width: 500, boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ padding:'24px 32px', borderBottom: `1px solid ${BORDER}`, display:'flex', justifyContent:'space-between', alignItems:'center', background: NAV_BG }}>
          <h2 style={{ fontSize:18, fontWeight:900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Update Dispatch Status</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: SURFACE, opacity: 0.6 }}><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding: 32 }}>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Operational Status</label>
            <select 
              className="inp" value={form.status} 
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              style={{ padding: '12px 16px', fontWeight: 800, color: NAV_BG }}
            >
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Current Location</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                className="inp" value={form.location} 
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))} 
                placeholder="e.g. Mumbai Logistics Hub" 
                style={{ paddingLeft: 40, fontWeight: 800, color: NAV_BG }}
              />
            </div>
          </div>
          <div style={{ marginBottom: 32 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Dispatch Notes</label>
            <textarea 
              className="inp" rows={3} value={form.notes} 
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} 
              placeholder="Provide specific details about the transit status..." 
              style={{ padding: '12px 16px', fontWeight: 600, color: NAV_BG, minHeight: 80 }}
            />
          </div>
          <div style={{ display:'flex', gap:16 }}>
            <button 
              type="button" onClick={onClose} 
              style={{ flex:1, background: 'none', border: `1px solid ${BORDER}`, color: MUTED, fontWeight: 800, cursor: 'pointer', padding: '14px' }}
            >
              CANCEL
            </button>
            <button 
              type="submit" disabled={loading} 
              style={{ flex:2, background: ACCENT, color: NAV_BG, border: 'none', fontWeight: 900, cursor: 'pointer', padding: '14px' }}
            >
              {loading ? 'SYNCHRONIZING...' : 'CONFIRM UPDATE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LogisticsTracking() {
  const [selected, setSelected] = useState<any>(null);
  const [updating, setUpdating] = useState<any>(null);
  const qc = useQueryClient();

  const { data, isLoading: loading } = useQuery({
    queryKey: ['logistics-mine'],
    queryFn: () => logisticsApi.myShipments(),
    refetchInterval: 15000,
  });

  const { data: trackingData } = useQuery({
    queryKey: ['tracking', selected?.id],
    queryFn: () => logisticsApi.getTracking(selected.id),
    enabled: !!selected?.id,
    refetchInterval: 10000,
  });

  const tracking: Record<string, any[]> = selected?.id
    ? { [selected.id]: Array.isArray(trackingData) ? trackingData : [] }
    : {};

  const handleSelect = (s: any) => setSelected(s);

  const handleUpdate = async (shipmentId: string, data: any) => {
    await logisticsApi.updateTracking(shipmentId, data);
    qc.invalidateQueries({ queryKey: ['logistics-mine'] });
    qc.invalidateQueries({ queryKey: ['tracking', shipmentId] });
    qc.invalidateQueries({ queryKey: ['logistics-dashboard'] });
  };

  const shipments: any[] = data?.data || [];
  const activeShipments = shipments.filter(s => !['DELIVERED','CANCELLED'].includes(s.status));

  if (loading && !shipments.length) return <BrandedLoader message="ACCESSING GLOBAL FLEET DATA..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Tracking', href: '/logistics/tracking' }]} customRoot={{ label: 'Logistics', href: '/logistics/dashboard' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Fleet Monitor</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Real-time coordination and dispatch tracking for active logistics operations.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', padding: '10px 16px', gap: 12 }}>
            <Search size={16} color={MUTED} />
            <input placeholder="Search Shipments..." style={{ border: 'none', background: 'none', outline: 'none', fontSize: 13, fontWeight: 800, color: NAV_BG }} />
          </div>
          <button style={{ background: NAV_BG, border: 'none', color: SURFACE, padding: '10px 20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={16} /> Filter
          </button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'400px 1fr', gap:32, alignItems:'start' }}>
        {/* Shipment list */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          <div style={{ padding:'24px 32px', borderBottom: `1px solid ${BORDER}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Active Monitor</h2>
            <span style={{ fontSize: 11, fontWeight: 900, color: CYAN, background: `${CYAN}10`, padding: '4px 12px' }}>{activeShipments.length} UNITS</span>
          </div>
          <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
            {!shipments.length ? (
              <div style={{ padding: 80, textAlign: 'center', color: MUTED }}>
                <Truck size={48} style={{ margin: '0 auto 24px', opacity: 0.1 }} />
                <p style={{ fontSize: 14, fontWeight: 800 }}>No active transits</p>
              </div>
            ) : (
              shipments.map(s => {
                const status = STATUS_MAP[s.status] || STATUS_MAP.PENDING;
                const isSelected = selected?.id === s.id;
                return (
                  <div 
                    key={s.id} 
                    onClick={() => handleSelect(s)} 
                    style={{ 
                      padding:'24px 32px', borderBottom: `1px solid ${BORDER}`, cursor:'pointer', 
                      background: isSelected ? '#F8F9FC' : 'transparent', 
                      transition:'all 0.2s', 
                      borderLeft: `4px solid ${isSelected ? CYAN : 'transparent'}` 
                    }}
                  >
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                      <span style={{ fontSize: 10, fontWeight: 900, color: status.color, background: status.bg, padding: '4px 10px', letterSpacing: '0.05em' }}>{status.label}</span>
                      <span style={{ fontSize: 10, color: MUTED, fontWeight: 800, textTransform: 'uppercase' }}>{s.type?.replace('_',' ')}</span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: NAV_BG, display: 'flex', alignItems: 'center', gap: 12 }}>
                      {s.origin} <ArrowRight size={14} color={CYAN} /> {s.destination}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Timeline Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {!selected ? (
            <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 120, textAlign: 'center', color: MUTED }}>
              <div style={{ width: 100, height: 100, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
                <Navigation size={48} style={{ opacity: 0.1 }} />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Select Shipment to Track</h3>
              <p style={{ fontSize: 15 }}>Real-time telemetry and dispatch history will appear here.</p>
            </div>
          ) : (
            <>
              {/* Detailed Header */}
              <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, display: 'flex', alignItems: 'center', gap: 16 }}>
                      {selected.origin} <ArrowRight size={20} color={CYAN} /> {selected.destination}
                    </h2>
                    <p style={{ fontSize: 14, color: MUTED, marginTop: 4, fontWeight: 800, textTransform: 'uppercase' }}>{selected.type?.replace('_',' ')} · SHIPMENT ID: <span style={{ color: CYAN, fontFamily: 'monospace' }}>#{selected.id.slice(0, 8)}</span></p>
                  </div>
                  {!['DELIVERED','CANCELLED'].includes(selected.status) && (
                    <button 
                      onClick={() => setUpdating(selected)} 
                      style={{ background: ACCENT, color: NAV_BG, border: 'none', padding: '12px 24px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <Plus size={18} /> UPDATE STATUS
                    </button>
                  )}
                </div>

                {/* Status Stepper */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {STATUSES.map((s, i) => {
                    const statusIdx = STATUSES.indexOf(selected.status as any);
                    const isDone = statusIdx >= i;
                    const isCurrent = selected.status === s;
                    
                    return (
                      <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                          <div style={{ 
                            width: 32, height: 32, background: isCurrent ? ACCENT : isDone ? CYAN : '#F8F9FC', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            border: `2px solid ${isCurrent ? ACCENT : isDone ? CYAN : BORDER}`,
                            transition: 'all 0.3s'
                          }}>
                            {isDone && !isCurrent ? <Check size={16} color={SURFACE} /> : <div style={{ width: 8, height: 8, background: isCurrent ? NAV_BG : BORDER }} />}
                          </div>
                          {i < STATUSES.length - 1 && (
                            <div style={{ flex: 1, height: 4, background: statusIdx > i ? CYAN : BORDER, transition: 'all 0.3s' }} />
                          )}
                        </div>
                        <span style={{ fontSize: 9, fontWeight: 900, color: isCurrent ? NAV_BG : isDone ? CYAN : MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.replace('_', ' ')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tracking Log */}
              <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 40 }}>
                <h3 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <History size={18} color={CYAN} /> Operational Timeline
                </h3>
                {!(tracking[selected.id]?.length) ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#F8F9FC', padding: 24 }}>
                    <Info size={20} color={CYAN} />
                    <p style={{ fontSize: 14, color: MUTED, fontWeight: 700 }}>No telemetry logs recorded. Use the "Update Status" button to initiate tracking.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 32, position: 'relative' }}>
                    <div style={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: 2, background: BORDER, zIndex: 0 }} />
                    {tracking[selected.id].map((log: any) => {
                      const status = STATUS_MAP[log.status] || STATUS_MAP.PENDING;
                      const Icon = status.icon;
                      return (
                        <div key={log.id} style={{ display: 'flex', gap: 24, position: 'relative', zIndex: 1 }}>
                          <div style={{ width: 32, height: 32, background: status.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                            <Icon size={16} color={SURFACE} />
                          </div>
                          <div style={{ flex: 1, paddingTop: 4 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                              <h4 style={{ fontSize: 16, fontWeight: 900, color: NAV_BG }}>{status.label}</h4>
                              <span style={{ fontSize: 11, color: MUTED, fontWeight: 800 }}>{new Date(log.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            {log.location && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: CYAN, fontSize: 12, fontWeight: 800, marginBottom: 8 }}>
                                <MapPin size={14} /> {log.location}
                              </div>
                            )}
                            {log.notes && <p style={{ fontSize: 14, color: MUTED, fontWeight: 600, lineHeight: 1.5 }}>{log.notes}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {updating && (
        <UpdateModal
          shipment={updating}
          onClose={() => setUpdating(null)}
          onUpdate={(d) => handleUpdate(updating.id, d)}
        />
      )}
    </div>
  );
}
