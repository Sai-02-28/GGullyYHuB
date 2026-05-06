'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { Truck, MapPin, Weight, Calendar, Send, X, ChevronRight } from 'lucide-react';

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
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'#fff', borderRadius:16, width:480, boxShadow:'0 24px 80px rgba(0,0,0,.3)' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h2 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A' }}>Submit Transport Quote</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#9AA3B5' }}><X size={20} /></button>
        </div>
        <div style={{ padding:'14px 24px', background:'#F8F9FC', borderBottom:'1px solid #EEF1F6', fontSize:13, color:'#5A6680' }}>
          <div style={{ fontWeight:600, marginBottom:4 }}>{shipment.type.replace('_',' ')} · {shipment.origin} → {shipment.destination}</div>
          {shipment.weight && <span>Weight: {shipment.weight}kg</span>}
        </div>
        <form onSubmit={handleSubmit} style={{ padding:24 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            <div>
              <label className="lbl lbl-req">Quote Amount (₹)</label>
              <input className="inp" type="number" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div>
              <label className="lbl">Estimated Days</label>
              <input className="inp" type="number" min="1" value={form.estimatedDays} onChange={e => setForm(f => ({ ...f, estimatedDays: e.target.value }))} />
            </div>
          </div>
          <div style={{ marginBottom:20 }}>
            <label className="lbl">Notes</label>
            <textarea className="inp inp-area" rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Vehicle type, conditions, insurance, etc." />
          </div>
          <div style={{ display:'flex', gap:12 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex:1 }}>Cancel</button>
            <button type="submit" disabled={!form.amount || loading} className="btn" style={{ flex:2, background:'#00BCD4', color:'#fff', border:'none', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <Send size={15} /> {loading ? 'Submitting...' : 'Submit Quote'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LogisticsShipments() {
  const [tab, setTab] = useState<'available'|'mine'>('available');
  const [quoting, setQuoting] = useState<any>(null);
  const qc = useQueryClient();

    const { data: available, isLoading: loadingA } = useQuery({ queryKey: ['logistics-available'], queryFn: () => logisticsApi.availableShipments(), retry: 1 });
    const { data: mine, isLoading: loadingM } = useQuery({ queryKey: ['logistics-mine'], queryFn: () => logisticsApi.myShipments(), retry: 1 });
  const loading = loadingA || loadingM;

  const handleQuote = async (shipmentId: string, data: any) => {
    await logisticsApi.submitQuote(shipmentId, data);
    qc.invalidateQueries({ queryKey: ['logistics-available'] });
    qc.invalidateQueries({ queryKey: ['logistics-mine'] });
    qc.invalidateQueries({ queryKey: ['logistics-dashboard'] });
  };

  const TYPE_COLORS: Record<string, string> = {
    FULL_TRUCK: '#3B82F6', PART_TRUCK: '#8B5CF6', COURIER: '#10B981',
  };
  const STATUS_COLORS: Record<string, string> = {
    PENDING: '#9AA3B5', QUOTED: '#3B82F6', BOOKED: '#8B5CF6',
    PICKED: '#F59E0B', IN_TRANSIT: '#00BCD4', DELIVERED: '#10B981', CANCELLED: '#EF4444',
  };

  const items = tab === 'available' ? (available?.data || []) : (mine?.data || []);

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Shipments</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>Browse available requests and manage your active shipments</p>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:24, background:'#F8F9FC', borderRadius:10, padding:4, width:'fit-content' }}>
        {([['available','Available Requests'],['mine','My Shipments']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{ padding:'8px 20px', borderRadius:8, border:'none', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .15s',
            background: tab===key ? '#fff' : 'transparent',
            color: tab===key ? '#0B1D3A' : '#9AA3B5',
            boxShadow: tab===key ? '0 1px 4px rgba(11,29,58,.1)' : 'none' }}>
            {label} ({tab===key ? items.length : (key==='available'?available?.total:mine?.total) ?? '…'})
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:80, color:'#9AA3B5' }}>Loading shipments...</div>
      ) : !items.length ? (
        <div style={{ textAlign:'center', padding:80 }}>
          <Truck size={48} style={{ margin:'0 auto 16px', color:'#D8DDE8' }} />
          <h3 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A', marginBottom:8 }}>No shipments</h3>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>{tab === 'available' ? 'No new shipment requests right now. Check back soon.' : 'You have not quoted on any shipments yet.'}</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {items.map((s: any) => {
            const myQuote = s.quotes?.[0];
            const typeColor = TYPE_COLORS[s.type] || '#9AA3B5';
            const statusColor = STATUS_COLORS[s.status] || '#9AA3B5';
            return (
              <div key={s.id} style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:20, boxShadow:'0 1px 4px rgba(11,29,58,.04)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <span style={{ fontSize:12, fontWeight:700, color:typeColor, background:`${typeColor}15`, padding:'3px 10px', borderRadius:20 }}>
                        {s.type.replace('_', ' ')}
                      </span>
                      <span style={{ fontSize:12, fontWeight:700, color:statusColor, background:`${statusColor}15`, padding:'3px 10px', borderRadius:20 }}>
                        {s.status}
                      </span>
                      {s.quotes?.length > 0 && tab === 'available' && (
                        <span style={{ fontSize:11, color:'#9AA3B5' }}>{s.quotes.length} quote(s) submitted</span>
                      )}
                    </div>

                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                      <MapPin size={15} color="#00BCD4" />
                      <span style={{ fontSize:15, fontWeight:600, color:'#0B1D3A' }}>{s.origin}</span>
                      <ChevronRight size={14} color="#D8DDE8" />
                      <span style={{ fontSize:15, fontWeight:600, color:'#0B1D3A' }}>{s.destination}</span>
                    </div>

                    <div style={{ display:'flex', flexWrap:'wrap', gap:16, fontSize:13, color:'#5A6680' }}>
                      {s.weight && <span style={{ display:'flex', alignItems:'center', gap:4 }}><Weight size={13} /> {s.weight} kg</span>}
                      {s.dimensions && <span>📐 {s.dimensions}</span>}
                      {s.pickupDate && <span style={{ display:'flex', alignItems:'center', gap:4 }}><Calendar size={13} /> {new Date(s.pickupDate).toLocaleDateString('en-IN')}</span>}
                      {s.contactName && <span>👤 {s.contactName}</span>}
                    </div>

                    {s.description && (
                      <p style={{ fontSize:13, color:'#9AA3B5', marginTop:8, lineHeight:1.5 }}>{s.description}</p>
                    )}
                  </div>

                  <div style={{ flexShrink:0, textAlign:'right' }}>
                    {tab === 'mine' && myQuote ? (
                      <div style={{ background:'#E0F7FA', border:'1px solid #00BCD4', borderRadius:10, padding:'12px 16px', minWidth:140 }}>
                        <div style={{ fontSize:11, color:'#00BCD4', fontWeight:700, marginBottom:4 }}>YOUR QUOTE</div>
                        <div style={{ fontSize:20, fontWeight:800, color:'#0B2A4A' }}>₹{myQuote.amount.toLocaleString()}</div>
                        {myQuote.estimatedDays && <div style={{ fontSize:11, color:'#5A6680' }}>{myQuote.estimatedDays} days</div>}
                        {myQuote.isSelected && <div style={{ fontSize:11, fontWeight:700, color:'#10B981', marginTop:4 }}>✅ SELECTED</div>}
                      </div>
                    ) : tab === 'available' && s.status !== 'CANCELLED' ? (
                      <button onClick={() => setQuoting(s)} className="btn" style={{ background:'#00BCD4', color:'#fff', border:'none', display:'flex', alignItems:'center', gap:8 }}>
                        <Send size={14} /> Submit Quote
                      </button>
                    ) : null}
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
