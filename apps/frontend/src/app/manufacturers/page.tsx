'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { 
  Search, MapPin, Star, CheckCircle2, Clock, 
  ArrowLeft, Filter, X, ChevronDown, Shield,
  Zap, Building2, Activity, Globe
} from 'lucide-react';
import { useManufacturers, useCategories, useIndustries, useCapabilities } from '@/hooks/useApi';
import { Navbar } from '@/components/layout/Navbar';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

function ManufacturersContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [dSearch, setDSearch] = useState(searchParams.get('q') || '');
  const [showFilter, setShowFilter] = useState(false);
  
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCapability, setSelectedCapability] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(searchParams.get('loc') || '');

  useEffect(() => {
    const q = searchParams.get('q');
    const loc = searchParams.get('loc');
    if (q) { setSearch(q); setDSearch(q); }
    if (loc) setSelectedLocation(loc);
  }, [searchParams]);

  const { data: industries = [] } = useIndustries();
  const { data: cats = [] } = useCategories(selectedIndustry || undefined);
  const { data: capabilities = [] } = useCapabilities(selectedCategory || undefined);

  const { data, isLoading } = useManufacturers({ 
    search: dSearch || undefined, 
    status: 'APPROVED', 
    limit: 12,
    industryId: selectedIndustry || undefined,
    categoryId: selectedCategory || undefined,
    capabilityId: selectedCapability || undefined,
  });

  const mfgs = data?.data ?? [];

  const filtered = mfgs.filter((m: any) => {
    if (selectedLocation && !m.location?.toLowerCase().includes(selectedLocation.toLowerCase())) return false;
    return true;
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__ms);
    (window as any).__ms = setTimeout(() => setDSearch(v), 350);
  };

  const activeFilters = [selectedCategory, selectedIndustry, selectedCapability, selectedLocation].filter(Boolean).length;
  const locations = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Coimbatore'];

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
      <Navbar />
      
      {/* Tactical Header */}
      <div style={{ background: NAV_BG, padding: '64px 0', borderBottom: `1px solid rgba(255,255,255,0.1)`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 900, color: ACCENT, textDecoration: 'none', textTransform: 'uppercase', marginBottom: 24, letterSpacing: '0.05em' }}>
            <ArrowLeft size={14} /> BACK TO OPERATIONS
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ padding: '4px 10px', background: `${ACCENT}20`, color: ACCENT, fontSize: 11, fontWeight: 900, letterSpacing: '0.1em' }}>NETWORK REGISTRY</div>
            <div style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: 11, fontWeight: 900, letterSpacing: '0.1em' }}>5,000+ VERIFIED PARTNERS</div>
          </div>
          <h1 style={{ fontSize: 42, fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>SUPPLY CHAIN PARTNERS</h1>
          
          <div style={{ display: 'flex', gap: 16, marginTop: 40, maxWidth: 800 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: MUTED }} size={18} />
              <input value={search} onChange={e => handleSearch(e.target.value)}
                placeholder="SEARCH BY COMPANY, PRODUCT, OR CAPABILITY..."
                style={{ width: '100%', height: 56, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', paddingLeft: 48, color: '#fff', fontSize: 14, fontWeight: 700, outline: 'none' }} />
            </div>
            <button
              onClick={() => setShowFilter(v => !v)}
              style={{ height: 56, padding: '0 24px', background: showFilter ? ACCENT : 'transparent', border: `1.5px solid ${ACCENT}`, color: showFilter ? NAV_BG : ACCENT, fontSize: 13, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textTransform: 'uppercase' }}>
              <Filter size={18} /> {showFilter ? 'CLOSE FILTERS' : 'ADVANCED FILTERS'}
              {activeFilters > 0 && <span style={{ padding: '2px 6px', background: NAV_BG, color: ACCENT, fontSize: 10, marginLeft: 4 }}>{activeFilters}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className="container py-12">
        {/* Filter Panel */}
        {showFilter && (
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32, marginBottom: 40 }}>
            <div style={{ display: 'flex', itemsCenter: 'center', justifyContent: 'space-between', marginBottom: 24, borderBottom: `1px solid ${BORDER}`, paddingBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', margin: 0 }}>PARAMETER CALIBRATION</h3>
              <button onClick={() => { setSelectedCategory(''); setSelectedIndustry(''); setSelectedCapability(''); setSelectedLocation(''); }} style={{ background: 'none', border: 'none', color: MUTED, fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>RESET ALL</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <label className="lbl">INDUSTRY DOMAIN</label>
                <select value={selectedIndustry} onChange={e => { setSelectedIndustry(e.target.value); setSelectedCategory(''); setSelectedCapability(''); }} className="inp" style={{ fontWeight: 700 }}>
                  <option value="">ALL INDUSTRIES</option>
                  {(industries as any[]).map((i: any) => <option key={i.id} value={i.id}>{i.name.toUpperCase()}</option>)}
                </select>
              </div>
              <div>
                <label className="lbl">SPECIALIZATION</label>
                <select value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setSelectedCapability(''); }} className="inp" disabled={!selectedIndustry} style={{ fontWeight: 700 }}>
                  <option value="">{selectedIndustry ? 'ALL CATEGORIES' : 'AWAITING INDUSTRY'}</option>
                  {(cats as any[]).map((c: any) => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
                </select>
              </div>
              <div>
                <label className="lbl">TECHNICAL CAPABILITY</label>
                <select value={selectedCapability} onChange={e => setSelectedCapability(e.target.value)} className="inp" disabled={!selectedCategory} style={{ fontWeight: 700 }}>
                  <option value="">{selectedCategory ? 'ALL CAPABILITIES' : 'AWAITING CATEGORY'}</option>
                  {(capabilities as any[]).map((cap: any) => <option key={cap.id} value={cap.id}>{cap.name.toUpperCase()}</option>)}
                </select>
              </div>
              <div>
                <label className="lbl">GEOGRAPHIC RADIUS</label>
                <select value={selectedLocation} onChange={e => setSelectedLocation(e.target.value)} className="inp" style={{ fontWeight: 700 }}>
                  <option value="">ALL LOCATIONS</option>
                  {locations.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results Counter */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <p style={{ fontSize: 12, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {isLoading ? 'SYNCHRONIZING PARTNER DATA...' : `${filtered.length} PARTNERS MATCHED YOUR CRITERIA`}
          </p>
          <div style={{ display: 'flex', itemsCenter: 'center', gap: 12 }}>
            <div className="pulsing-dot" />
            <span style={{ fontSize: 10, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase' }}>NETWORK ACTIVE</span>
          </div>
        </div>

        {/* Grid of Partner Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? Array(6).fill(0).map((_, i) => (
            <div key={i} style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
              <div className="shim h-6 w-2/3 mb-4" />
              <div className="shim h-4 w-1/3 mb-6" />
              <div className="shim h-24 w-full mb-6" />
              <div className="grid grid-cols-2 gap-4"><div className="shim h-10 w-full" /><div className="shim h-10 w-full" /></div>
            </div>
          )) : filtered.length === 0 ? (
            <div className="col-span-3 text-center py-24" style={{ background: SURFACE, border: `1px solid ${BORDER}` }}>
              <Building2 size={48} color={BORDER} style={{ marginBottom: 24 }} />
              <h2 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase' }}>NO PARTNERS DETECTED</h2>
              <p style={{ fontSize: 13, color: MUTED, fontWeight: 700, marginTop: 8 }}>ADJUST PARAMETERS TO EXPAND REGISTRY SEARCH</p>
              <button onClick={() => { setSelectedCategory(''); setSelectedIndustry(''); setSelectedLocation(''); setSearch(''); setDSearch(''); }} style={{ marginTop: 24, padding: '12px 24px', background: NAV_BG, color: ACCENT, border: 'none', fontSize: 12, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>CLEAR ALL FILTERS</button>
            </div>
          ) : filtered.map((m: any) => (
            <div key={m.id} className="card group" style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 0, transition: 'all 0.3s' }}>
              <div style={{ padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div style={{ width: 48, height: 48, background: `${ACCENT}10`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={24} color={ACCENT} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#ECFDF5', color: '#10B981', fontSize: 10, fontWeight: 900 }}>
                    <Shield size={12} /> VERIFIED
                  </div>
                </div>
                
                <Link href={`/manufacturers/${m.id}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, margin: '0 0 4px 0', textTransform: 'uppercase' }} className="group-hover:text-[#F5A623] transition-colors">{m.companyName}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: MUTED }}>
                    <MapPin size={14} /> {m.location.toUpperCase()}
                  </div>
                </Link>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '20px 0' }}>
                  {m.categories?.slice(0, 2).map((mc: any) => <span key={mc.category?.id} className="tag" style={{ background: '#F8F9FC', color: NAV_BG, fontWeight: 900 }}>{mc.category?.name.toUpperCase()}</span>)}
                  {m.capabilities?.slice(0, 2).map((mc: any) => <span key={mc.capability?.id} className="tag" style={{ background: `${ACCENT}15`, color: ACCENT, fontWeight: 900 }}>{mc.capability?.name.toUpperCase()}</span>)}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, borderTop: `1px solid ${BORDER}`, paddingTop: 20 }}>
                  <div>
                    <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', margin: '0 0 4px 0' }}>RESPONSE LATENCY</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 900, color: NAV_BG }}>
                      <Activity size={14} color="#3B82F6" /> ~3.2 HOURS
                    </div>
                  </div>
                  <div>
                    <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', margin: '0 0 4px 0' }}>QUALITY RATING</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 900, color: NAV_BG }}>
                      <Star size={14} className="fill-[#F5A623] text-[#F5A623]" /> 4.9 / 5.0
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, borderTop: `1px solid ${BORDER}` }}>
                <Link href={`/manufacturers/${m.id}`} style={{ padding: '16px', textAlign: 'center', fontSize: 11, fontWeight: 900, color: NAV_BG, textDecoration: 'none', borderRight: `1px solid ${BORDER}`, textTransform: 'uppercase' }} className="hover:bg-gray-50">
                  PROFILE
                </Link>
                <Link href={`/rfq?mfgId=${m.id}`} style={{ padding: '16px', textAlign: 'center', fontSize: 11, fontWeight: 900, color: ACCENT, textDecoration: 'none', textTransform: 'uppercase' }} className="hover:bg-gray-50">
                  SECURE QUOTE
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ManufacturersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center font-bold text-navy-900">RECALIBRATING PARTNER MATRIX...</div>}>
      <ManufacturersContent />
    </Suspense>
  );
}
