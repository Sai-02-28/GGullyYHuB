'use client';
import { useState, useEffect } from 'react';
import { supplierApi } from '@/lib/api';
import { Search, Filter, Tag, MessageSquare, Phone, Mail, Clock, CheckCircle2, XCircle, ArrowRight, Star, TrendingUp, Eye, Send } from 'lucide-react';

type LeadStatus = 'NEW' | 'VIEWED' | 'REPLIED' | 'NEGOTIATING' | 'WON' | 'LOST';

const STATUS_CONFIG: Record<LeadStatus, { label: string; bg: string; color: string; icon: any }> = {
  NEW:         { label: 'New',         bg: '#EFF6FF', color: '#3B82F6', icon: Clock },
  VIEWED:      { label: 'Viewed',      bg: '#F5F3FF', color: '#8B5CF6', icon: Eye },
  REPLIED:     { label: 'Replied',     bg: '#FFF4DC', color: '#F5A623', icon: Send },
  NEGOTIATING: { label: 'Negotiating', bg: '#E0F2FE', color: '#0284C7', icon: MessageSquare },
  WON:         { label: 'Won',         bg: '#ECFDF5', color: '#10B981', icon: CheckCircle2 },
  LOST:        { label: 'Lost',        bg: '#FEF2F2', color: '#EF4444', icon: XCircle },
};

function LeadCard({ enquiry, onStatusChange }: { enquiry: any; onStatusChange: (id: string, s: LeadStatus) => void }) {
  const [expanded, setExpanded] = useState(false);
  const myQuote = enquiry.quotes?.[0];
  const cfg = STATUS_CONFIG[enquiry._leadStatus as LeadStatus || 'NEW'];
  const Icon = cfg.icon;

  return (
    <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden', marginBottom:10, boxShadow:'0 1px 4px rgba(11,29,58,.04)' }}>
      <div style={{ padding:'14px 18px', cursor:'pointer' }} onClick={() => setExpanded(e => !e)}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
              <span style={{ fontSize:11, fontWeight:700, background:cfg.bg, color:cfg.color, padding:'3px 10px', borderRadius:20, display:'flex', alignItems:'center', gap:4 }}>
                <Icon size={11} /> {cfg.label}
              </span>
              <span style={{ fontSize:11, color:'#9AA3B5' }}>#{enquiry.enquiryNumber}</span>
              {!enquiry.viewedAt && <span style={{ fontSize:10, fontWeight:800, background:'#F5A623', color:'#0B1D3A', padding:'2px 6px', borderRadius:10 }}>NEW</span>}
            </div>
            <h3 style={{ fontSize:15, fontWeight:700, color:'#0B1D3A', marginBottom:4 }}>{enquiry.requirement}</h3>
            <div style={{ display:'flex', gap:14, fontSize:12, color:'#5A6680' }}>
              <span>📦 {enquiry.quantity} {enquiry.unit || ''}</span>
              {enquiry.location && <span>📍 {enquiry.location}</span>}
              {enquiry.buyerName && <span>👤 {enquiry.buyerName}</span>}
              {enquiry.phone && <span>📞 {enquiry.phone}</span>}
            </div>
          </div>
          <div style={{ textAlign:'right', flexShrink:0 }}>
            {myQuote ? (
              <div style={{ fontSize:18, fontWeight:800, color:'#10B981' }}>₹{myQuote.amount.toLocaleString()}</div>
            ) : (
              <div style={{ fontSize:12, color:'#F5A623', fontWeight:700 }}>No quote yet</div>
            )}
            <div style={{ fontSize:11, color:'#9AA3B5', marginTop:2 }}>
              {new Date(enquiry.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop:'1px solid #F8F9FC', padding:'14px 18px', background:'#FAFBFC' }}>
          {enquiry.description && (
            <p style={{ fontSize:13, color:'#5A6680', marginBottom:12, lineHeight:1.6 }}>{enquiry.description}</p>
          )}
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <span style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>Update Status:</span>
            {(Object.keys(STATUS_CONFIG) as LeadStatus[]).map(s => (
              <button key={s} onClick={() => onStatusChange(enquiry.id, s)}
                style={{ padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:700, cursor:'pointer', transition:'all .15s', fontFamily:'inherit',
                  background: enquiry._leadStatus === s ? STATUS_CONFIG[s].bg : '#fff',
                  border: `1.5px solid ${enquiry._leadStatus === s ? STATUS_CONFIG[s].color : '#EEF1F6'}`,
                  color: enquiry._leadStatus === s ? STATUS_CONFIG[s].color : '#9AA3B5' }}>
                {STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
          {enquiry.buyerEmail && (
            <div style={{ display:'flex', gap:10, marginTop:12 }}>
              <a href={`mailto:${enquiry.buyerEmail}`} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:8, background:'#EFF6FF', color:'#3B82F6', fontSize:12, fontWeight:700, textDecoration:'none' }}>
                <Mail size={13} /> Email Buyer
              </a>
              {enquiry.phone && (
                <a href={`tel:${enquiry.phone}`} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:8, background:'#ECFDF5', color:'#10B981', fontSize:12, fontWeight:700, textDecoration:'none' }}>
                  <Phone size={13} /> Call Buyer
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LeadManagerPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<LeadStatus | 'ALL'>('ALL');
  const [leadStatuses, setLeadStatuses] = useState<Record<string, LeadStatus>>({});

  useEffect(() => {
    supplierApi.enquiries(1).then(d => {
      setData(d);
      // Load saved lead statuses from localStorage
      try {
        const saved = JSON.parse(localStorage.getItem('gh_lead_statuses') || '{}');
        setLeadStatuses(saved);
      } catch {}
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const updateStatus = (id: string, status: LeadStatus) => {
    const updated = { ...leadStatuses, [id]: status };
    setLeadStatuses(updated);
    localStorage.setItem('gh_lead_statuses', JSON.stringify(updated));
  };

  const enriched = (data?.data || []).map((em: any) => ({
    ...em.enquiry,
    viewedAt: em.viewedAt,
    quotes: em.enquiry.quotes || [],
    _leadStatus: leadStatuses[em.enquiryId] || (em.viewedAt ? 'VIEWED' : 'NEW'),
  }));

  const filtered = enriched.filter((e: any) => {
    const matchSearch = !search || e.requirement.toLowerCase().includes(search.toLowerCase()) || e.enquiryNumber?.includes(search);
    const matchFilter = filter === 'ALL' || e._leadStatus === filter;
    return matchSearch && matchFilter;
  });

  const counts = Object.keys(STATUS_CONFIG).reduce((acc, k) => ({
    ...acc, [k]: enriched.filter((e: any) => e._leadStatus === k).length
  }), {} as Record<string, number>);

  const wonRevenue = enriched.filter((e: any) => e._leadStatus === 'WON')
    .reduce((s: number, e: any) => s + (e.quotes?.[0]?.amount || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Lead Manager</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>Track, manage, and convert your enquiry leads into business</p>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Leads',  value:enriched.length,      color:'#0B1D3A', bg:'#F8F9FC' },
          { label:'New',          value:counts.NEW||0,         color:'#3B82F6', bg:'#EFF6FF' },
          { label:'Won',          value:counts.WON||0,         color:'#10B981', bg:'#ECFDF5' },
          { label:'Won Revenue',  value:`₹${wonRevenue.toLocaleString()}`, color:'#F5A623', bg:'#FFF9EE' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:'16px 18px' }}>
            <div style={{ fontSize:24, fontWeight:800, color, marginBottom:2 }}>{value}</div>
            <div style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div style={{ display:'flex', gap:10, marginBottom:20, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#9AA3B5' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads by requirement or ID..."
            style={{ width:'100%', padding:'9px 12px 9px 32px', borderRadius:8, border:'1.5px solid #EEF1F6', fontSize:13, color:'#0B1D3A', outline:'none', fontFamily:'inherit', boxSizing:'border-box' }}
            onFocus={e => e.target.style.borderColor='#F5A623'}
            onBlur={e => e.target.style.borderColor='#EEF1F6'} />
        </div>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {(['ALL', ...Object.keys(STATUS_CONFIG)] as const).map(s => (
            <button key={s} onClick={() => setFilter(s as any)} style={{ padding:'7px 14px', borderRadius:8, border:'1.5px solid', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit', transition:'all .15s',
              background: filter===s ? '#0B1D3A' : '#fff',
              borderColor: filter===s ? '#0B1D3A' : '#EEF1F6',
              color: filter===s ? '#fff' : '#9AA3B5' }}>
              {s === 'ALL' ? `All (${enriched.length})` : `${STATUS_CONFIG[s as LeadStatus].label} (${counts[s]||0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Lead cards */}
      {loading ? (
        <div style={{ textAlign:'center', padding:80, color:'#9AA3B5' }}>Loading leads...</div>
      ) : !filtered.length ? (
        <div style={{ textAlign:'center', padding:80 }}>
          <TrendingUp size={48} style={{ margin:'0 auto 16px', color:'#D8DDE8' }} />
          <h3 style={{ fontSize:18, fontWeight:700, color:'#0B1D3A', marginBottom:8 }}>No leads yet</h3>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>Get approved by admin and complete your profile to start receiving matched enquiries.</p>
        </div>
      ) : (
        filtered.map((e: any) => (
          <LeadCard key={e.id} enquiry={e} onStatusChange={updateStatus} />
        ))
      )}
    </div>
  );
}
