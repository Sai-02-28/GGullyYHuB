'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { MapPin, Clock, CheckCircle2, Truck, Package, X } from 'lucide-react';

const STATUSES = ['PENDING','QUOTED','BOOKED','PICKED','IN_TRANSIT','DELIVERED'] as const;
const STATUS_ICONS: Record<string, any> = {
  PENDING: Clock, QUOTED: Package, BOOKED: CheckCircle2,
  PICKED: Package, IN_TRANSIT: Truck, DELIVERED: CheckCircle2, CANCELLED: X,
};
const STATUS_COLORS: Record<string, string> = {
  PENDING:'#9AA3B5', QUOTED:'#3B82F6', BOOKED:'#8B5CF6',
  PICKED:'#F59E0B', IN_TRANSIT:'#00BCD4', DELIVERED:'#10B981', CANCELLED:'#EF4444',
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
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'#fff', borderRadius:16, width:460, boxShadow:'0 24px 80px rgba(0,0,0,.3)' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h2 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A' }}>Update Tracking</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#9AA3B5' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding:24 }}>
          <div style={{ marginBottom:16 }}>
            <label className="lbl lbl-req">New Status</label>
            <select className="inp" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
          </div>
          <div style={{ marginBottom:16 }}>
            <label className="lbl">Current Location</label>
            <input className="inp" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Mumbai Sorting Hub" />
          </div>
          <div style={{ marginBottom:20 }}>
            <label className="lbl">Notes</label>
            <textarea className="inp inp-area" rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any additional notes..." />
          </div>
          <div style={{ display:'flex', gap:12 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex:1 }}>Cancel</button>
            <button type="submit" disabled={loading} className="btn" style={{ flex:2, background:'#00BCD4', color:'#fff', border:'none' }}>
              {loading ? 'Updating...' : 'Update Status'}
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

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Shipment Tracking</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>Update real-time status for your active shipments</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:20, alignItems:'start' }}>
        {/* Shipment list */}
        <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontSize:14, fontWeight:700, color:'#0B1D3A' }}>Active Shipments</h2>
            <span style={{ fontSize:12, fontWeight:700, color:'#00BCD4', background:'#E0F7FA', padding:'2px 8px', borderRadius:20 }}>{activeShipments.length}</span>
          </div>
          {loading ? (
            <div style={{ padding:40, textAlign:'center', color:'#9AA3B5', fontSize:13 }}>Loading...</div>
          ) : !shipments.length ? (
            <div style={{ padding:40, textAlign:'center', color:'#9AA3B5', fontSize:13 }}>
              <Truck size={32} style={{ margin:'0 auto 8px', opacity:.3 }} />
              <p>No shipments to track</p>
            </div>
          ) : (
            shipments.map(s => {
              const sc = STATUS_COLORS[s.status] || '#9AA3B5';
              const isSelected = selected?.id === s.id;
              return (
                <div key={s.id} onClick={() => handleSelect(s)} style={{ padding:'14px 20px', borderBottom:'1px solid #F8F9FC', cursor:'pointer', background: isSelected ? '#E0F7FA' : 'transparent', transition:'background .15s', borderLeft: isSelected ? '3px solid #00BCD4' : '3px solid transparent' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ fontSize:12, fontWeight:700, color:sc, background:`${sc}15`, padding:'2px 8px', borderRadius:20 }}>{s.status}</span>
                    <span style={{ fontSize:11, color:'#9AA3B5' }}>{s.type.replace('_',' ')}</span>
                  </div>
                  <div style={{ fontSize:13, fontWeight:600, color:'#0B1D3A' }}>{s.origin} → {s.destination}</div>
                </div>
              );
            })
          )}
        </div>

        {/* Timeline */}
        <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
          {!selected ? (
            <div style={{ padding:60, textAlign:'center', color:'#9AA3B5' }}>
              <MapPin size={40} style={{ margin:'0 auto 12px', opacity:.3 }} />
              <p style={{ fontSize:14 }}>Select a shipment to view tracking timeline</p>
            </div>
          ) : (
            <>
              <div style={{ padding:'14px 20px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:'#0B1D3A' }}>{selected.origin} → {selected.destination}</div>
                  <div style={{ fontSize:12, color:'#9AA3B5' }}>{selected.type.replace('_',' ')}</div>
                </div>
                {!['DELIVERED','CANCELLED'].includes(selected.status) && (
                  <button onClick={() => setUpdating(selected)} className="btn" style={{ background:'#00BCD4', color:'#fff', border:'none', fontSize:12, padding:'7px 14px' }}>
                    + Update Status
                  </button>
                )}
              </div>

              {/* Status stepper */}
              <div style={{ padding:'20px 24px', borderBottom:'1px solid #EEF1F6' }}>
                <div style={{ display:'flex', alignItems:'center' }}>
                  {STATUSES.map((s, i) => {
                    const isDone = STATUSES.indexOf(selected.status as any) >= i;
                    const current = selected.status === s;
                    const sc = STATUS_COLORS[s];
                    return (
                      <div key={s} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center' }}>
                        <div style={{ display:'flex', alignItems:'center', width:'100%' }}>
                          {i > 0 && <div style={{ flex:1, height:2, background: isDone ? '#00BCD4' : '#EEF1F6', transition:'background .3s' }} />}
                          <div style={{ width:24, height:24, borderRadius:'50%', background: current ? '#00BCD4' : isDone ? '#E0F7FA' : '#F8F9FC', border:`2px solid ${current?'#00BCD4':isDone?'#00BCD4':'#EEF1F6'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            {isDone && !current && <CheckCircle2 size={12} color="#00BCD4" />}
                            {current && <div style={{ width:8, height:8, borderRadius:'50%', background:'#fff' }} />}
                          </div>
                          {i < STATUSES.length - 1 && <div style={{ flex:1, height:2, background: STATUSES.indexOf(selected.status as any) > i ? '#00BCD4' : '#EEF1F6' }} />}
                        </div>
                        <div style={{ fontSize:9, fontWeight:600, color: current?'#00BCD4':isDone?'#5A6680':'#D8DDE8', marginTop:4, textAlign:'center' }}>{s.replace('_','\n')}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tracking log */}
              <div style={{ padding:'20px 24px' }}>
                <h3 style={{ fontSize:13, fontWeight:700, color:'#0B1D3A', marginBottom:16 }}>Tracking Log</h3>
                {!(tracking[selected.id]?.length) ? (
                  <p style={{ fontSize:13, color:'#9AA3B5' }}>No tracking updates yet. Click "Update Status" to add the first log.</p>
                ) : (
                  <div style={{ position:'relative' }}>
                    <div style={{ position:'absolute', left:10, top:0, bottom:0, width:2, background:'#EEF1F6' }} />
                    {tracking[selected.id].map((log: any) => {
                      const sc = STATUS_COLORS[log.status] || '#9AA3B5';
                      const Icon = STATUS_ICONS[log.status] || Clock;
                      return (
                        <div key={log.id} style={{ display:'flex', gap:16, marginBottom:16, position:'relative' }}>
                          <div style={{ width:20, height:20, borderRadius:'50%', background:sc, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, zIndex:1 }}>
                            <Icon size={10} color="#fff" />
                          </div>
                          <div style={{ flex:1, paddingTop:1 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
                              <span style={{ fontSize:13, fontWeight:700, color:'#0B1D3A' }}>{log.status.replace('_',' ')}</span>
                              <span style={{ fontSize:11, color:'#9AA3B5' }}>{new Date(log.timestamp).toLocaleString('en-IN')}</span>
                            </div>
                            {log.location && <div style={{ fontSize:12, color:'#5A6680', display:'flex', alignItems:'center', gap:4 }}><MapPin size={11} /> {log.location}</div>}
                            {log.notes && <div style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>{log.notes}</div>}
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
