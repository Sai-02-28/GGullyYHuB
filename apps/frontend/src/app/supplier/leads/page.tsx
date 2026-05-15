'use client';
import { useState, useEffect } from 'react';
import { supplierApi, messagesApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { 
  Search, Filter, Tag, MessageSquare, Phone, Mail, 
  Clock, CheckCircle2, XCircle, ArrowRight, Star, 
  TrendingUp, Eye, Send, Target, Briefcase, 
  BarChart3, User, MapPin, Package, Layers
} from 'lucide-react';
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

type LeadStatus = 'NEW' | 'VIEWED' | 'REPLIED' | 'NEGOTIATING' | 'WON' | 'LOST';

const STATUS_CONFIG: Record<LeadStatus, { label: string; bg: string; color: string; icon: any }> = {
  NEW:         { label: 'NEW OPPORTUNITY', bg: '#EFF6FF', color: '#3B82F6', icon: Target },
  VIEWED:      { label: 'REVIEWED',        bg: '#F5F3FF', color: '#8B5CF6', icon: Eye },
  REPLIED:     { label: 'BID SUBMITTED',   bg: `${ACCENT}10`, color: ACCENT, icon: Send },
  NEGOTIATING: { label: 'IN NEGOTIATION',  bg: `${CYAN}10`, color: CYAN, icon: MessageSquare },
  WON:         { label: 'ORDER CONVERTED', bg: '#ECFDF5', color: '#10B981', icon: CheckCircle2 },
  LOST:        { label: 'ARCHIVED',        bg: '#F8F9FC', color: MUTED, icon: XCircle },
};

function LeadCard({ enquiry, onStatusChange }: { enquiry: any; onStatusChange: (id: string, s: LeadStatus) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const router = useRouter();
  const myQuote = enquiry.quotes?.[0];

  const handleChat = async () => {
    setStartingChat(true);
    try {
      const conv = await messagesApi.createConversation({
        enquiryId: enquiry.id,
        title: `Lead: ${enquiry.requirement}`,
        participantIds: [enquiry.buyer?.userId].filter(Boolean),
      });
      router.push(`/supplier/messages?id=${conv.id}`);
    } catch (err) {
      console.error('Failed to start chat:', err);
    } finally {
      setStartingChat(false);
    }
  };
  const cfg = STATUS_CONFIG[enquiry._leadStatus as LeadStatus || 'NEW'];
  const Icon = cfg.icon;

  return (
    <div style={{ 
      background: SURFACE, border: `1px solid ${BORDER}`, overflow: 'hidden', 
      marginBottom: 16, transition: 'all 0.2s',
      boxShadow: expanded ? '0 10px 30px rgba(11,29,58,0.05)' : 'none'
    }}>
      <div 
        style={{ padding: '24px 32px', cursor: 'pointer', background: expanded ? '#FAFBFC' : SURFACE }} 
        onClick={() => setExpanded(e => !e)}
      >
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:24 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
              <span style={{ 
                fontSize: 10, fontWeight: 900, background: cfg.bg, color: cfg.color, 
                padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 6,
                letterSpacing: '0.05em'
              }}>
                <Icon size={12} /> {cfg.label}
              </span>
              <span style={{ fontSize: 11, color: MUTED, fontWeight: 700, fontFamily: 'monospace' }}>#{enquiry.enquiryNumber}</span>
              {!enquiry.viewedAt && (
                <span style={{ fontSize: 9, fontWeight: 900, background: ACCENT, color: NAV_BG, padding: '2px 8px' }}>URGENT</span>
              )}
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {enquiry.requirement}
            </h3>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: MUTED, fontWeight: 700 }}>
                <Package size={14} /> {enquiry.quantity} {enquiry.unit || 'UNITS'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: MUTED, fontWeight: 700 }}>
                <MapPin size={14} /> {enquiry.location || 'GLOBAL DELIVERY'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: MUTED, fontWeight: 700 }}>
                <User size={14} /> {enquiry.buyerName || 'ANONYMOUS BUYER'}
              </div>
            </div>
          </div>
          
          <div style={{ textAlign:'right', flexShrink:0, paddingLeft: 32, borderLeft: `1px solid ${BORDER}` }}>
            {myQuote ? (
              <div style={{ fontSize: 24, fontWeight: 900, color: '#10B981' }}>₹{myQuote.amount.toLocaleString()}</div>
            ) : (
              <div style={{ fontSize: 13, color: ACCENT, fontWeight: 900 }}>PENDING BID</div>
            )}
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4, fontWeight: 700 }}>
              ESTABLISHED: {new Date(enquiry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: `1px solid ${BORDER}`, padding: '32px', background: SURFACE }}>
          <div style={{ marginBottom: 32 }}>
            <h4 style={{ fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Detailed Requirements</h4>
            <p style={{ fontSize: 15, color: TEXT, lineHeight: 1.6, fontWeight: 600 }}>{enquiry.description || 'No additional technical specifications provided.'}</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 32 }}>
            <div>
              <h4 style={{ fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Operational Controls</h4>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {(Object.keys(STATUS_CONFIG) as LeadStatus[]).map(s => (
                  <button 
                    key={s} 
                    onClick={() => onStatusChange(enquiry.id, s)}
                    style={{ 
                      padding: '8px 16px', fontSize: 10, fontWeight: 900, cursor: 'pointer', 
                      transition: 'all 0.2s', letterSpacing: '0.05em',
                      background: enquiry._leadStatus === s ? STATUS_CONFIG[s].color : SURFACE,
                      border: `1.5px solid ${enquiry._leadStatus === s ? STATUS_CONFIG[s].color : BORDER}`,
                      color: enquiry._leadStatus === s ? SURFACE : MUTED 
                    }}
                  >
                    {STATUS_CONFIG[s].label}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h4 style={{ fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Communication Gateway</h4>
              <div style={{ display: 'flex', gap: 12 }}>
                <button 
                  onClick={handleChat}
                  disabled={startingChat}
                  style={{ 
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, 
                    padding: '12px', background: NAV_BG, color: SURFACE, fontSize: 12, fontWeight: 900, 
                    border: 'none', cursor: 'pointer', letterSpacing: '0.05em' 
                  }}
                >
                  <MessageSquare size={16} /> {startingChat ? 'CONNECTING...' : 'CHAT WITH BUYER'}
                </button>
                {enquiry.phone && (
                  <a 
                    href={`tel:${enquiry.phone}`} 
                    style={{ 
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, 
                      padding: '12px', background: CYAN, color: NAV_BG, fontSize: 12, fontWeight: 900, 
                      textDecoration: 'none', letterSpacing: '0.05em' 
                    }}
                  >
                    <Phone size={16} /> DIRECT CALL
                  </a>
                )}
              </div>
            </div>
          </div>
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

  if (loading && !data) return <BrandedLoader message="SYNCHRONIZING INDUSTRIAL PIPELINE..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Leads', href: '/supplier/leads' }]} customRoot={{ label: 'Supplier', href: '/supplier/dashboard' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Industrial Pipeline</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Monitor, qualify, and convert manufacturing opportunities into active orders.</p>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '16px 24px', textAlign: 'right' }}>
            <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', marginBottom: 4 }}>Conversion Revenue</p>
            <p style={{ fontSize: 20, fontWeight: 900, color: '#10B981' }}>₹{wonRevenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      <div style={{ display:'flex', gap:16, marginBottom:32, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:300, position:'relative' }}>
          <Search size={18} color={BORDER} style={{ position:'absolute', left:16, top:'50%', transform:'translateY(-50%)' }} />
          <input 
            value={search} onChange={e => setSearch(e.target.value)} 
            placeholder="Search by requirement, materials, or Inquiry ID..."
            style={{ 
              width:'100%', padding:'14px 20px 14px 48px', border:`1px solid ${BORDER}`, 
              fontSize: 14, fontWeight: 700, color: NAV_BG, fontFamily: 'inherit' 
            }}
          />
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {(['ALL', ...Object.keys(STATUS_CONFIG)] as const).map(s => (
            <button 
              key={s} 
              onClick={() => setFilter(s as any)} 
              style={{ 
                padding:'12px 20px', fontSize:11, fontWeight:900, cursor:'pointer', transition:'all 0.2s',
                background: filter === s ? NAV_BG : SURFACE,
                border: `1.5px solid ${filter === s ? NAV_BG : BORDER}`,
                color: filter === s ? SURFACE : MUTED,
                letterSpacing: '0.05em'
              }}
            >
              {s === 'ALL' ? `ALL LEADS (${enriched.length})` : `${STATUS_CONFIG[s as LeadStatus].label} (${counts[s]||0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Leads */}
      {!filtered.length ? (
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 120, textAlign: 'center' }}>
          <div style={{ width: 100, height: 100, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
            <TrendingUp size={48} style={{ opacity: 0.1 }} />
          </div>
          <h3 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Pipeline Clear</h3>
          <p style={{ color: MUTED, fontSize: 15 }}>New industrial enquiries will appear here once verified by GullyHub Admin.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filtered.map((e: any) => (
            <LeadCard key={e.id} enquiry={e} onStatusChange={updateStatus} />
          ))}
        </div>
      )}
    </div>
  );
}
