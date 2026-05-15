'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Eye, Factory, CheckCircle2, Clock, XCircle, Filter, RefreshCw, ChevronRight } from 'lucide-react';
import { useManufacturers, useManufacturerStatusCounts } from '@/hooks/useApi';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const BDG: Record<string,string> = { 
  PENDING:'badge-pending', APPROVED:'badge-approved', REJECTED:'badge-rejected' 
};

const LBLS: Record<string,string> = { 
  PENDING:'PENDING', APPROVED:'APPROVED', REJECTED:'REJECTED' 
};

export default function ManufacturersPage() {
  const [search, setSearch] = useState('');
  const [dSearch, setDSearch] = useState('');
  const [tab, setTab] = useState('');

  const { data: counts } = useManufacturerStatusCounts();
  const { data, isLoading, refetch } = useManufacturers({ 
    search: dSearch||undefined, 
    status: tab||undefined 
  });
  const mfgs = data?.data ?? [];

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__st);
    (window as any).__st = setTimeout(() => setDSearch(v), 350);
  };

  const tabs = [
    { key:'', label:'All Partners', count: counts?.total??0, icon: Factory },
    { key:'PENDING', label:'Pending Review', count: counts?.pending??0, icon: Clock },
    { key:'APPROVED', label:'Verified Fleet', count: counts?.approved??0, icon: CheckCircle2 },
    { key:'REJECTED', label:'Flagged', count: counts?.rejected??0, icon: XCircle },
  ];

  if (isLoading && !data) return <BrandedLoader message="ACCESSING PARTNER REGISTRY..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Partner Registry</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Vetting and verification of global manufacturing partners.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative', width: 320 }}>
            <Search size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              value={search} 
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search Partner Registry..."
              style={{ width: '100%', padding: '12px 20px 12px 48px', border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 700, color: NAV_BG }}
            />
          </div>
          <button 
            onClick={() => refetch()}
            style={{ background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, padding: '12px', cursor: 'pointer' }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 1, background: BORDER, border: `1px solid ${BORDER}`, marginBottom: 24 }}>
        {tabs.map(t => (
          <button 
            key={t.key} 
            onClick={() => setTab(t.key)}
            style={{
              flex: 1, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
              background: tab === t.key ? NAV_BG : SURFACE,
              color: tab === t.key ? SURFACE : MUTED,
              border: 'none', cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            <t.icon size={16} color={tab === t.key ? ACCENT : MUTED} />
            <span style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t.label}</span>
            <span style={{ 
              fontSize: 10, fontWeight: 900, padding: '2px 8px', 
              background: tab === t.key ? 'rgba(255,255,255,0.1)' : '#F8F9FC',
              color: tab === t.key ? SURFACE : NAV_BG
            }}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ paddingLeft: 32 }}>COMPANY PROFILE</th>
              <th>OPERATIONAL CONTACT</th>
              <th>GEOGRAPHIC BASE</th>
              <th>CAPABILITIES</th>
              <th>VERIFICATION STATUS</th>
              <th className="text-right" style={{ paddingRight: 32 }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {mfgs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '120px 0' }}>
                  <Factory size={48} style={{ margin: '0 auto 24px', opacity: 0.1 }} />
                  <p style={{ color: MUTED, fontSize: 15, fontWeight: 700 }}>No manufacturer records matched current tactical filters.</p>
                </td>
              </tr>
            ) : mfgs.map((m: any) => (
              <tr key={m.id} className="hover:bg-[#F8F9FC]">
                <td style={{ paddingLeft: 32 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 40, height: 40, background: '#E8EDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Factory size={18} color={NAV_BG} />
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 800, color: NAV_BG, margin: 0 }}>{m.companyName}</p>
                      <p style={{ fontSize: 11, color: MUTED, fontWeight: 600, margin: 0 }}>ID: {m.id.substring(0, 8).toUpperCase()}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG, margin: 0 }}>{m.contactPerson}</p>
                  <p style={{ fontSize: 11, color: MUTED, fontWeight: 600, margin: 0 }}>{m.email}</p>
                </td>
                <td>
                  <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG, margin: 0 }}>{m.location}</p>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {m.categories?.length > 0 ? (
                      m.categories.slice(0,2).map((mc:any) => (
                        <span key={mc.id} style={{ fontSize: 9, fontWeight: 900, background: '#E8EDF4', color: NAV_BG, padding: '2px 8px', textTransform: 'uppercase' }}>
                          {mc.category?.name || 'GENERAL'}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: 9, color: MUTED, fontWeight: 700, fontStyle: 'italic' }}>NO CAPABILITIES LISTED</span>
                    )}
                    {(m.categories?.length??0)>2 && (
                      <span style={{ fontSize: 9, fontWeight: 900, background: '#F8F9FC', border: `1px solid ${BORDER}`, color: NAV_BG, padding: '2px 6px' }}>
                        +{m.categories.length-2}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`badge ${BDG[m.status]||'badge-new'}`} style={{ fontSize: 9 }}>
                    {LBLS[m.status]??m.status}
                  </span>
                </td>
                <td className="text-right" style={{ paddingRight: 32 }}>
                  <Link href={`/admin/manufacturers/${m.id}`}>
                    <button style={{ background: 'none', border: `1.5px solid ${BORDER}`, padding: '8px 16px', fontSize: 10, fontWeight: 900, color: NAV_BG, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }} className="hover:border-[#F5A623] hover:text-[#F5A623] transition-all">
                      <Eye size={14} /> VIEW PROFILE
                    </button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
