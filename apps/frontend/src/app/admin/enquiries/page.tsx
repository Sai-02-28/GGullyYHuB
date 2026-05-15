'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Eye, Calendar, MessageSquare, Filter, RefreshCw, Layers, Zap, Clock, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useEnquiries, useEnquiryStatusCounts, useAllCategories } from '@/hooks/useApi';
import { format } from 'date-fns';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const safeFormat = (d: any, fmt: string) => { 
  try { return d ? format(new Date(d), fmt) : '—'; } 
  catch { return '—'; } 
};

const BDG: Record<string,string> = { 
  NEW:'badge-new', MATCHED:'badge-matched', IN_PROGRESS:'badge-inprogress', CLOSED:'badge-closed' 
};

const LBLS: Record<string,string> = { 
  NEW:'NEW', MATCHED:'MATCHED', IN_PROGRESS:'IN PROGRESS', CLOSED:'CLOSED' 
};

export default function EnquiriesPage() {
  const [search, setSearch] = useState('');
  const [dSearch, setDSearch] = useState('');
  const [status, setStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const { data: counts } = useEnquiryStatusCounts();
  const { data: cats } = useAllCategories();
  const { data, isLoading, refetch } = useEnquiries({ 
    search: dSearch||undefined, 
    status: status||undefined, 
    categoryId: categoryId||undefined 
  });
  const enqs = data?.data ?? [];

  const handleSearch = (v: string) => { 
    setSearch(v); 
    clearTimeout((window as any).__est); 
    (window as any).__est = setTimeout(() => setDSearch(v), 350); 
  };

  const cards = [
    { label:'Market Demand', value: counts?.total??0, key:'', color: NAV_BG, bg:'#E8EDF4', urgent: false, icon: Layers },
    { label:'New Leads', value: counts?.new??0, key:'NEW', color:'#2563EB', bg:'#EFF6FF', urgent: false, icon: Zap },
    { label:'Vendor Match', value: counts?.matched??0, key:'MATCHED', color:'#7C3AED', bg:'#F5F3FF', urgent: false, icon: Clock },
    { label:'Active Ops', value: counts?.inProgress??0, key:'IN_PROGRESS', color: ACCENT, bg:`${ACCENT}10`, urgent: true, icon: RefreshCw },
    { label:'Completed', value: counts?.closed??0, key:'CLOSED', color:'#10B981', bg:'#ECFDF5', urgent: false, icon: CheckCircle2 },
  ];

  if (isLoading && !data) return <BrandedLoader message="SYNCHRONIZING MARKET DEMAND DATA..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Market Enquiries</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Strategic oversight of buyer requirements and lead distribution velocity.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button 
            onClick={() => refetch()}
            style={{ background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, padding: '12px', cursor: 'pointer' }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Tactical KPI Grid */}
      <div className="grid grid-cols-5 gap-6 mb-8">
        {cards.map(s => (
          <div 
            key={s.label} 
            onClick={() => setStatus(s.key)}
            className="admin-stat group"
            style={{ 
              cursor: 'pointer', border: status === s.key ? `1.5px solid ${s.color}` : `1px solid ${BORDER}`,
              padding: '20px 24px', transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
              background: status === s.key ? `${s.color}05` : SURFACE
            }}
          >
            {s.urgent && s.value > 0 && (
              <div className="absolute top-0 left-0 right-0 h-1 animate-pulse" style={{ background: s.color }} />
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <p style={{ fontSize: 10, fontWeight: 900, color: status === s.key ? s.color : MUTED, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</p>
              {s.urgent && s.value > 0 && <span className="flex w-2 h-2 rounded-none animate-ping" style={{ background: s.color }} />}
            </div>
            <p style={{ fontSize: 28, fontWeight: 900, color: s.color, margin: 0 }}>{s.value}</p>
            {status === s.key && (
              <div className="absolute bottom-[-4px] right-[-4px] opacity-10">
                {s.icon && <s.icon size={48} />}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            value={search} 
            onChange={e => handleSearch(e.target.value)} 
            placeholder="Search tactical requirements..." 
            style={{ width: '100%', padding: '12px 20px 12px 48px', border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 700, color: NAV_BG }}
          />
        </div>
        <select 
          value={categoryId} 
          onChange={e => setCategoryId(e.target.value)} 
          style={{ width: 220, padding: '0 16px', border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 700, color: NAV_BG, background: SURFACE }}
        >
          <option value="">All Categories</option>
          {(cats??[]).map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select 
          value={status} 
          onChange={e => setStatus(e.target.value)} 
          style={{ width: 180, padding: '0 16px', border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 700, color: NAV_BG, background: SURFACE }}
        >
          <option value="">All Status</option>
          <option value="NEW">NEW</option>
          <option value="MATCHED">MATCHED</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="CLOSED">CLOSED</option>
        </select>
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ paddingLeft: 32 }}>ENQUIRY ID</th>
                <th>REQUIREMENT PROFILE</th>
                <th>BUYER ENTITY</th>
                <th>INDUSTRIAL SECTOR</th>
                <th className="text-right">QUANTITY</th>
                <th className="text-right">MATCHED</th>
                <th>LOG DATE</th>
                <th>STATUS</th>
                <th className="text-right" style={{ paddingRight: 32 }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {enqs.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '120px 0' }}>
                    <MessageSquare size={48} style={{ margin: '0 auto 24px', opacity: 0.1 }} />
                    <p style={{ color: MUTED, fontSize: 15, fontWeight: 700 }}>No requirement records matched current tactical filters.</p>
                  </td>
                </tr>
              ) : enqs.map((e:any) => (
                <tr key={e.id} style={{ background: e.status==='IN_PROGRESS' ? '#FFFBF5' : undefined }} className="hover:bg-[#F8F9FC]">
                  <td style={{ paddingLeft: 32 }}>
                    <span style={{ fontSize: 11, fontWeight: 900, color: ACCENT, fontFamily: 'monospace' }}>{e.enquiryNumber}</span>
                  </td>
                  <td>
                    <p style={{ fontSize: 14, fontWeight: 800, color: NAV_BG, margin: 0, maxWidth: 200 }} className="truncate">{e.requirement}</p>
                    <p style={{ fontSize: 11, color: MUTED, fontWeight: 600, margin: 0 }} className="truncate">{e.buyer?.company??e.buyerCompany??'Direct Buyer'}</p>
                  </td>
                  <td>
                    <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG, margin: 0 }}>{e.buyer?.user?.name??e.buyerName??'Guest'}</p>
                  </td>
                  <td>
                    {e.category && (
                      <span style={{ fontSize: 9, fontWeight: 900, background: '#E8EDF4', color: NAV_BG, padding: '2px 8px', textTransform: 'uppercase' }}>
                        {e.category.name}
                      </span>
                    )}
                  </td>
                  <td className="text-right" style={{ fontWeight: 800, color: NAV_BG }}>{e.quantity}</td>
                  <td className="text-right" style={{ fontWeight: 800, color: MUTED }}>{e.matchedManufacturers?.length??0} Partners</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: MUTED, fontWeight: 700 }}>
                      <Calendar size={12} /> {safeFormat(e.createdAt, 'MMM d, yy')}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${BDG[e.status]||'badge-new'}`} style={{ fontSize: 9, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {e.status==='IN_PROGRESS' && <span className="w-1.5 h-1.5 rounded-none animate-pulse" style={{ background:'#C2410C' }} />}
                      {LBLS[e.status]??e.status}
                    </span>
                  </td>
                  <td className="text-right" style={{ paddingRight: 32 }}>
                    <Link href={`/admin/enquiries/${e.id}`}>
                      <button style={{ background: 'none', border: `1.5px solid ${BORDER}`, padding: '8px 16px', fontSize: 10, fontWeight: 900, color: NAV_BG, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }} className="hover:border-[#F5A623] hover:text-[#F5A623] transition-all">
                        <Eye size={14} /> VIEW DETAILS
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

