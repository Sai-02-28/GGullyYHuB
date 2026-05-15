'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import { 
  IndianRupee, Calendar, MapPin, Package, Send, X, 
  CheckCircle2, Eye, Info, ArrowRight, Building2, TrendingUp, MessageSquare
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

const STATUS_COLORS: Record<string, string> = {
  NEW:         '#3B82F6',
  MATCHED:     '#8B5CF6',
  IN_PROGRESS: '#F5A623',
  CLOSED:      '#9AA3B5',
};

/* ─── Quote Modal ───────────────────────────────────────────────────── */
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
    <div style={{ position:'fixed', inset:0, background:'rgba(11,29,58,0.6)', backdropFilter: 'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding: 20 }}>
      <div style={{ background: SURFACE, width:'100%', maxWidth:540, boxShadow:'0 24px 80px rgba(0,0,0,.3)', position: 'relative' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background: ACCENT }} />
        
        <div style={{ padding:'24px 32px', borderBottom:`1px solid ${BORDER}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <h2 style={{ fontSize:18, fontWeight:900, color: NAV_BG }}>Submit Commercial Quote</h2>
            <p style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>Secure this industrial lead by providing your best manufacturing bid.</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: MUTED }}><X size={20} /></button>
        </div>

        <div style={{ padding:'16px 32px', background:'#F8F9FC', borderBottom:`1px solid ${BORDER}` }}>
          <div style={{ fontSize:14, fontWeight:800, color: NAV_BG, marginBottom:8 }}>{enquiry.requirement}</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:16, fontSize:11, fontWeight: 700, color: MUTED, textTransform: 'uppercase' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Package size={12} /> {enquiry.quantity} Units</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {enquiry.location || 'India'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><IndianRupee size={12} /> ₹{enquiry.budgetMin?.toLocaleString()} – ₹{enquiry.budgetMax?.toLocaleString()}</span>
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
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Delivery Time (Days)</label>
              <input 
                className="inp" type="number" min="1" value={form.deliveryDays} 
                onChange={e => setForm(f => ({ ...f, deliveryDays: e.target.value }))} 
                placeholder="e.g. 15"
                style={{ fontSize: 16, fontWeight: 700 }}
              />
            </div>
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Quote Specifications</label>
            <textarea 
              className="inp inp-area" value={form.description} 
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} 
              placeholder="Detail your manufacturing process, material quality, and terms..." 
              rows={3} 
            />
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', fontSize:11, fontWeight:800, color: NAV_BG, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>Quote Validity Until</label>
            <input 
              className="inp" type="date" value={form.validUntil} 
              onChange={e => setForm(f => ({ ...f, validUntil: e.target.value }))} 
              min={new Date().toISOString().split('T')[0]} 
            />
          </div>
          <div style={{ display:'flex', gap:12 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex:1, fontWeight: 800 }}>Cancel</button>
            <button type="submit" disabled={!form.amount || loading} className="btn" style={{ flex:2, background: ACCENT, color: NAV_BG, border:'none', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontWeight: 800 }}>
              <Send size={15} /> {loading ? 'Submitting...' : 'Submit Manufacturing Bid'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Page Component ───────────────────────────────────────────────── */
export default function SupplierEnquiries() {
  const [quoting, setQuoting] = useState<any>(null);
  const [filter, setFilter] = useState('ALL');
  const [startingChat, setStartingChat] = useState<string | null>(null);
  const qc = useQueryClient();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['supplier-enquiries'],
    queryFn: () => supplierApi.enquiries(),
    retry: 1,
  });

  if (isLoading) return <BrandedLoader message="FETCHING LEAD MATRIX..." />;

  const handleQuoteSubmit = async (enquiryId: string, formData: any) => {
    await supplierApi.submitQuote(enquiryId, formData);
    qc.invalidateQueries({ queryKey: ['supplier-enquiries'] });
    qc.invalidateQueries({ queryKey: ['supplier-dashboard'] });
  };

  const handleChat = async (enquiry: any) => {
    setStartingChat(enquiry.id);
    try {
      const conv = await messagesApi.createConversation({
        enquiryId: enquiry.id,
        title: `Discussion: ${enquiry.requirement}`,
        participantIds: [enquiry.buyer?.userId].filter(Boolean),
      });
      router.push(`/supplier/messages?id=${conv.id}`);
    } catch (err) {
      console.error('Failed to start chat:', err);
    } finally {
      setStartingChat(null);
    }
  };

  const items: any[] = data?.data || [];
  const filtered = filter === 'ALL' ? items : items.filter((em: any) => {
    const hasQuote = em.enquiry.quotes?.length > 0;
    return filter === 'QUOTED' ? hasQuote : !hasQuote;
  });

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Enquiries', href: '/supplier/enquiries' }]} customRoot={{ label: 'Supplier', href: '/supplier/dashboard' }} />
      
      <div style={{ marginBottom:32, display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Matched Enquiries</h1>
          <p style={{ color: MUTED, fontSize:15 }}>Real-time industrial RFQs matched to your manufacturing capabilities.</p>
        </div>
        
        {/* Filter Switcher */}
        <div style={{ display:'flex', background: '#EEF1F6', padding: 4, gap: 2 }}>
          {[
            { id: 'ALL', label: 'All Leads', count: items.length },
            { id: 'PENDING', label: 'Pending', count: items.filter(em => !em.enquiry.quotes?.length).length },
            { id: 'QUOTED', label: 'Quoted', count: items.filter(em => em.enquiry.quotes?.length > 0).length }
          ].map(f => (
            <button 
              key={f.id} 
              onClick={() => setFilter(f.id)}
              style={{
                padding: '8px 16px', border: 'none', fontSize: 12, fontWeight: 800,
                textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer',
                background: filter === f.id ? SURFACE : 'transparent',
                color: filter === f.id ? NAV_BG : MUTED,
                transition: 'all 0.2s'
              }}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
      </div>

      {!filtered.length ? (
        <div style={{ textAlign:'center', padding:'80px 20px', background: SURFACE, border: `1px solid ${BORDER}` }}>
          <div style={{ width: 64, height: 64, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Package size={32} color={MUTED} style={{ opacity: 0.3 }} />
          </div>
          <h3 style={{ fontSize:18, fontWeight:900, color: NAV_BG, marginBottom:8 }}>No matching enquiries found</h3>
          <p style={{ color: MUTED, fontSize:14, maxWidth: 400, margin: '0 auto' }}>
            {filter === 'ALL' 
              ? 'Matched enquiries will appear here once buyers post requirements matching your profile.' 
              : `You currently have no ${filter.toLowerCase()} enquiries in this view.`}
          </p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:16 }}>
          {filtered.map((em: any) => {
            const e = em.enquiry;
            const myQuote = e.quotes?.[0];
            const statusColor = STATUS_COLORS[e.status] || MUTED;
            
            return (
              <div key={em.enquiryId} style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 0, overflow: 'hidden', transition: 'all 0.2s' }} className="group hover:shadow-lg hover:border-orange-200">
                <div style={{ display:'flex', gap:0 }}>
                  {/* Status Indicator Strip */}
                  <div style={{ width: 6, background: statusColor }} />
                  
                  <div style={{ flex:1, padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                        <span style={{ fontSize:10, fontWeight:900, color: statusColor, background: `${statusColor}10`, padding: '3px 10px', letterSpacing: '0.06em' }}>
                          {e.status}
                        </span>
                        <span style={{ fontSize:10, fontWeight: 700, color: MUTED, letterSpacing: '0.05em' }}>#{e.enquiryNumber}</span>
                        {em.matchPriority === 1 && (
                          <span style={{ fontSize: 9, fontWeight: 900, background: '#ECFDF5', color: '#10B981', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={10} /> LOCAL BUYER
                          </span>
                        )}
                        {em.matchPriority === 2 && (
                          <span style={{ fontSize: 9, fontWeight: 900, background: '#EFF6FF', color: '#3B82F6', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={10} /> NEARBY REGION
                          </span>
                        )}
                        {em.matchPriority === 3 && (
                          <span style={{ fontSize: 9, fontWeight: 900, background: '#F8FAFF', color: MUTED, padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4, border: `1px solid ${BORDER}` }}>
                            <Building2 size={10} /> PAN INDIA
                          </span>
                        )}
                        {!em.viewedAt && (
                          <span style={{ fontSize:10, fontWeight:900, background: ACCENT, color: NAV_BG, padding: '2px 8px', letterSpacing: '0.05em' }}>NEW LEAD</span>
                        )}
                      </div>

                      <h3 style={{ fontSize:18, fontWeight:900, color: NAV_BG, marginBottom:16 }}>{e.requirement}</h3>

                      <div style={{ display:'flex', flexWrap:'wrap', gap:24 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Package size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Quantity</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{e.quantity} Units</p>
                          </div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MapPin size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Delivery To</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{e.location || 'India'}</p>
                          </div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <IndianRupee size={14} color={MUTED} />
                          </div>
                          <div>
                            <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Est. Budget</p>
                            <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>₹{e.budgetMin?.toLocaleString()} - ₹{e.budgetMax?.toLocaleString()}</p>
                          </div>
                        </div>
                        {e.targetDeliveryDate && (
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width: 32, height: 32, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Calendar size={14} color={MUTED} />
                            </div>
                            <div>
                              <p style={{ fontSize: 9, fontWeight: 800, color: MUTED, textTransform: 'uppercase' }}>Required By</p>
                              <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG }}>{new Date(e.targetDeliveryDate).toLocaleDateString('en-IN')}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {e.description && (
                        <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${BORDER}`, display: 'flex', gap: 8 }}>
                          <Info size={14} color={MUTED} style={{ marginTop: 2 }} />
                          <p style={{ fontSize:13, color: MUTED, lineHeight: 1.5 }}>{e.description}</p>
                        </div>
                      )}
                    </div>

                    <div style={{ flexShrink:0, textAlign:'right', paddingLeft: 40, borderLeft: `1px solid ${BORDER}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {myQuote ? (
                        <div style={{ minWidth:180 }}>
                          <p style={{ fontSize:10, color: '#10B981', fontWeight:900, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Quote Submitted</p>
                          <p style={{ fontSize:28, fontWeight:900, color: NAV_BG }}>₹{myQuote.amount.toLocaleString()}</p>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                            <span style={{ fontSize:11, fontWeight: 700, color: MUTED }}>{myQuote.deliveryDays} Days Lead Time</span>
                          </div>
                          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                            <span style={{ fontSize:10, fontWeight: 800, background: '#ECFDF5', color: '#10B981', padding: '2px 8px', letterSpacing: '0.05em' }}>
                              {myQuote.status?.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      ) : e.status !== 'CLOSED' && (
                        <button 
                          onClick={() => setQuoting(e)} 
                          className="btn" 
                          style={{ 
                            background: ACCENT, color: NAV_BG, border:'none', 
                            width: '100%',
                            display:'flex', alignItems:'center', justifyContent: 'center', gap:8, 
                            padding: '12px 24px', fontWeight: 800 
                          }}
                        >
                          <Send size={16} /> Submit Bid
                        </button>
                      )}

                      <button 
                        onClick={() => handleChat(e)}
                        disabled={startingChat === e.id || !myQuote}
                        className="btn btn-ghost"
                        style={{ 
                          width: '100%',
                          display:'flex', alignItems:'center', justifyContent: 'center', gap:8, 
                          padding: '12px 24px', fontWeight: 800, fontSize: 13,
                          border: `1px solid ${BORDER}`,
                          opacity: !myQuote ? 0.5 : 1,
                          cursor: !myQuote ? 'not-allowed' : 'pointer'
                        }}
                        title={!myQuote ? "Submit a quote first to start a chat" : "Chat with buyer"}
                      >
                        <MessageSquare size={16} /> {startingChat === e.id ? 'Starting...' : 'Chat with Buyer'}
                      </button>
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
          enquiry={quoting}
          onClose={() => setQuoting(null)}
          onSubmit={(fd) => handleQuoteSubmit(quoting.id, fd)}
        />
      )}
    </div>
  );
}
