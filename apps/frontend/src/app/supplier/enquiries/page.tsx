'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import { IndianRupee, Calendar, MapPin, Package, Send, X, CheckCircle2, Eye } from 'lucide-react';

function QuoteModal({ enquiry, onClose, onSubmit }: { enquiry: any; onClose: () => void; onSubmit: (data: any) => void }) {
  const [form, setForm] = useState({ amount: '', deliveryDays: '', description: '', validUntil: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount), deliveryDays: form.deliveryDays ? parseInt(form.deliveryDays) : undefined });
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'#fff', borderRadius:16, width:520, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 24px 80px rgba(0,0,0,.3)' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h2 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A' }}>Submit Quote</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#9AA3B5' }}><X size={20} /></button>
        </div>
        <div style={{ padding:'16px 24px', background:'#F8F9FC', borderBottom:'1px solid #EEF1F6' }}>
          <div style={{ fontSize:14, fontWeight:600, color:'#0B1D3A', marginBottom:4 }}>{enquiry.requirement}</div>
          <div style={{ display:'flex', gap:16, fontSize:12, color:'#9AA3B5' }}>
            <span>📦 {enquiry.quantity}</span>
            {enquiry.location && <span>📍 {enquiry.location}</span>}
            {enquiry.budgetMin && <span>💰 ₹{enquiry.budgetMin.toLocaleString()} – ₹{enquiry.budgetMax?.toLocaleString()}</span>}
          </div>
        </div>
        <form onSubmit={handleSubmit} style={{ padding:24 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            <div>
              <label className="lbl lbl-req">Quote Amount (₹)</label>
              <input className="inp" type="number" min="1" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="e.g. 50000" required />
            </div>
            <div>
              <label className="lbl">Delivery Days</label>
              <input className="inp" type="number" min="1" value={form.deliveryDays} onChange={e=>setForm(f=>({...f,deliveryDays:e.target.value}))} placeholder="e.g. 14" />
            </div>
          </div>
          <div style={{ marginBottom:16 }}>
            <label className="lbl">Quote Description</label>
            <textarea className="inp inp-area" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Describe your offer, materials, process..." rows={3} />
          </div>
          <div style={{ marginBottom:20 }}>
            <label className="lbl">Valid Until</label>
            <input className="inp" type="date" value={form.validUntil} onChange={e=>setForm(f=>({...f,validUntil:e.target.value}))} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div style={{ display:'flex', gap:12 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex:1 }}>Cancel</button>
            <button type="submit" disabled={!form.amount || loading} className="btn btn-primary" style={{ flex:2 }}>
              <Send size={15} /> {loading ? 'Submitting...' : 'Submit Quote'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SupplierEnquiries() {
  const [quoting, setQuoting] = useState<any>(null);
  const [filter, setFilter] = useState('ALL');
  const qc = useQueryClient();

  const { data, isLoading: loading } = useQuery({
    queryKey: ['supplier-enquiries'],
    queryFn: () => supplierApi.enquiries(),
    retry: 1,
  });

  const handleQuoteSubmit = async (enquiryId: string, formData: any) => {
    await supplierApi.submitQuote(enquiryId, formData);
    qc.invalidateQueries({ queryKey: ['supplier-enquiries'] });
    qc.invalidateQueries({ queryKey: ['supplier-dashboard'] });
  };

  const items: any[] = data?.data || [];
  const filtered = filter === 'ALL' ? items : items.filter((em: any) => {
    const hasQuote = em.enquiry.quotes?.length > 0;
    return filter === 'QUOTED' ? hasQuote : !hasQuote;
  });

  const STATUS_COLORS: Record<string, [string,string]> = {
    NEW:         ['#EFF6FF','#3B82F6'],
    MATCHED:     ['#F5F3FF','#8B5CF6'],
    IN_PROGRESS: ['#FFF4DC','#F5A623'],
    CLOSED:      ['#F8F9FC','#9AA3B5'],
  };

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Matched Enquiries</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>RFQs matched to your capabilities — submit quotes to win orders</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {['ALL','PENDING','QUOTED'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding:'7px 16px', borderRadius:8, border:'1.5px solid', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .15s',
            background: filter===f ? '#0B1D3A' : '#fff',
            borderColor: filter===f ? '#0B1D3A' : '#EEF1F6',
            color: filter===f ? '#fff' : '#9AA3B5' }}>
            {f === 'ALL' ? `All (${items.length})` : f === 'QUOTED' ? `Quoted (${items.filter(em=>em.enquiry.quotes?.length>0).length})` : `Pending (${items.filter(em=>!em.enquiry.quotes?.length).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:80, color:'#9AA3B5', fontSize:14 }}>Loading enquiries...</div>
      ) : !filtered.length ? (
        <div style={{ textAlign:'center', padding:80 }}>
          <Package size={48} style={{ margin:'0 auto 16px', color:'#D8DDE8' }} />
          <h3 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A', marginBottom:8 }}>No enquiries yet</h3>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>Complete your profile and get approved to start receiving matched enquiries.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map((em: any) => {
            const e = em.enquiry;
            const myQuote = e.quotes?.[0];
            const [bg, color] = STATUS_COLORS[e.status] || ['#F8F9FC','#9AA3B5'];
            return (
              <div key={em.enquiryId} style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:20, boxShadow:'0 1px 4px rgba(11,29,58,.04)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                      <span style={{ fontSize:11, fontWeight:700, background:bg, color, padding:'3px 10px', borderRadius:20 }}>{e.status}</span>
                      <span style={{ fontSize:11, color:'#9AA3B5' }}>#{e.enquiryNumber}</span>
                      {!em.viewedAt && <span style={{ fontSize:11, fontWeight:700, background:'#FFF4DC', color:'#F5A623', padding:'2px 8px', borderRadius:20 }}>NEW</span>}
                    </div>
                    <h3 style={{ fontSize:16, fontWeight:700, color:'#0B1D3A', marginBottom:8 }}>{e.requirement}</h3>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:16, fontSize:13, color:'#5A6680' }}>
                      <span style={{ display:'flex', alignItems:'center', gap:4 }}><Package size={13} /> {e.quantity}</span>
                      {e.location && <span style={{ display:'flex', alignItems:'center', gap:4 }}><MapPin size={13} /> {e.location}</span>}
                      {e.targetDeliveryDate && <span style={{ display:'flex', alignItems:'center', gap:4 }}><Calendar size={13} /> {new Date(e.targetDeliveryDate).toLocaleDateString('en-IN')}</span>}
                      {(e.budgetMin || e.budgetMax) && <span style={{ display:'flex', alignItems:'center', gap:4 }}><IndianRupee size={13} /> ₹{e.budgetMin?.toLocaleString()} – ₹{e.budgetMax?.toLocaleString()}</span>}
                    </div>
                    {e.description && <p style={{ fontSize:13, color:'#9AA3B5', marginTop:8, lineHeight:1.5 }}>{e.description}</p>}
                  </div>
                  <div style={{ flexShrink:0, textAlign:'right' }}>
                    {myQuote ? (
                      <div style={{ background:'#ECFDF5', border:'1px solid #10B981', borderRadius:10, padding:'12px 16px', minWidth:160 }}>
                        <div style={{ fontSize:11, color:'#10B981', fontWeight:700, marginBottom:4 }}><CheckCircle2 size={12} style={{ display:'inline', marginRight:4 }} />QUOTED</div>
                        <div style={{ fontSize:20, fontWeight:800, color:'#065F46' }}>₹{myQuote.amount.toLocaleString()}</div>
                        {myQuote.deliveryDays && <div style={{ fontSize:11, color:'#6EE7B7', marginTop:2 }}>{myQuote.deliveryDays} days delivery</div>}
                        <div style={{ fontSize:11, color:'#9AA3B5', marginTop:4 }}>Status: {myQuote.status}</div>
                      </div>
                    ) : (
                      e.status !== 'CLOSED' && (
                        <button onClick={() => setQuoting(e)} className="btn btn-primary">
                          <Send size={14} /> Submit Quote
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {quoting && (
        <QuoteModal
          enquiry={quoting}
          onClose={() => setQuoting(null)}
          onSubmit={(fd) => handleQuoteSubmit(quoting.id, fd)}
        />
      )}
    </div>
  );
}
