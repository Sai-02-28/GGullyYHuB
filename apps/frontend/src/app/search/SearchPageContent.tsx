'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Building2, Cpu, LayoutGrid, FileText, MapPin, Star, CheckCircle2, ArrowRight, Package, Globe, Truck } from 'lucide-react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { GlobalSearch } from '@/components/ui/GlobalSearch';
import { useLocation } from '@/store/location';
import { searchApi } from '@/lib/api';

const TABS = [
  { key: 'all',           label: 'All',           icon: Search },
  { key: 'manufacturers', label: 'Manufacturers',  icon: Building2 },
  { key: 'capabilities',  label: 'Capabilities',   icon: Cpu },
  { key: 'categories',    label: 'Categories',     icon: LayoutGrid },
  { key: 'rfqs',          label: 'RFQs',           icon: FileText },
  { key: 'industries',    label: 'Industries',     icon: Globe },
  { key: 'logistics',     label: 'Logistics',      icon: Truck },
];

const STATUS_COLOR: Record<string, string> = {
  NEW: '#10B981', MATCHED: '#3B82F6', IN_PROGRESS: '#F59E0B',
};

const TRENDING_TERMS = ['CNC Machining', 'Laser Cutting', 'Injection Molding', 'Sheet Metal', 'Welding', 'Casting'];

function ManufacturerCard({ m }: { m: any }) {
  const router = useRouter();
  return (
    <div style={{ background: '#fff', border: '1px solid #EEF1F6', padding: 20, boxShadow: '0 1px 4px rgba(11,29,58,.04)', transition: 'box-shadow .2s' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(11,29,58,.1)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 1px 4px rgba(11,29,58,.04)')}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', margin: 0 }}>{m.companyName}</h3>
            <CheckCircle2 size={14} style={{ color: '#10B981' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#9AA3B5' }}>
            <MapPin size={11} />{m.location || 'India'}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#FFFBEB', padding: '4px 10px', border: '1px solid #FDE68A' }}>
          <Star size={11} style={{ color: '#F59E0B', fill: '#F59E0B' }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>{m.rating?.toFixed(1) || '5.0'}</span>
        </div>
      </div>

      {m.category && <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 700, color: '#0B1D3A', background: '#F0F4FA', padding: '2px 8px', marginBottom: 10 }}>{m.category.name}</span>}

      {m.capabilities?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {m.capabilities.slice(0, 4).map((c: any) => (
            <span key={c.capability.id} style={{ fontSize: 11, color: '#5A6680', background: '#F8F9FC', border: '1px solid #EEF1F6', padding: '2px 8px' }}>{c.capability.name}</span>
          ))}
          {m.capabilities.length > 4 && <span style={{ fontSize: 11, color: '#9AA3B5', padding: '2px 6px' }}>+{m.capabilities.length - 4}</span>}
        </div>
      )}

      {m.description && <p style={{ fontSize: 12, color: '#9AA3B5', lineHeight: 1.6, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.description}</p>}

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => router.push('/rfq')} style={{ flex: 1, padding: '9px', background: '#F5A623', color: '#0B1D3A', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 800, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Package size={12} /> Send Enquiry
        </button>
        <button onClick={() => router.push(`/manufacturers`)} style={{ padding: '9px 14px', background: 'transparent', color: '#0B1D3A', border: '1px solid #D1D5DB', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
          Profile
        </button>
      </div>
    </div>
  );
}

export default function SearchPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { location, setLocation } = useLocation();
  const [results, setResults] = useState<any>({ manufacturers: [], capabilities: [], categories: [], rfqs: [], industries: [], logistics: [] });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('all');

  const query = searchParams.get('q') || '';
  const locationParam = searchParams.get('location') || '';

  const runSearch = useCallback(async (q: string, loc: string) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const data = await searchApi.search(q, loc || undefined);
      setResults(data);
    } catch {
      setResults({ manufacturers: [], capabilities: [], categories: [], rfqs: [], industries: [], logistics: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (query) runSearch(query, locationParam);
    else setResults({ manufacturers: [], capabilities: [], categories: [], rfqs: [] });
  }, [query, locationParam, runSearch]);

  const counts = {
    all: (results.manufacturers?.length || 0) + (results.capabilities?.length || 0) + (results.categories?.length || 0) + (results.rfqs?.length || 0),
    manufacturers: results.manufacturers?.length || 0,
    capabilities: results.capabilities?.length || 0,
    categories: results.categories?.length || 0,
    rfqs: results.rfqs?.length || 0,
    industries: results.industries?.length || 0,
    logistics: results.logistics?.length || 0,
  } as Record<string, number>;

  const total = counts.all;

  const handleLocationChange = (loc: string) => {
    setLocation(loc);
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (loc) params.set('location', loc);
    router.push(`/search?${params}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FC' }}>

      {/* ── Header Search Bar ── */}
      <div style={{ background: '#0B1D3A', padding: '16px 0', borderBottom: '3px solid #F5A623' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link href="/" style={{ color: 'rgba(255,255,255,.6)', textDecoration: 'none', fontSize: 13, fontWeight: 600, flexShrink: 0 }}>← Home</Link>
          <div style={{ display: 'flex', flex: 1, maxWidth: 680, border: '1.5px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.05)', overflow: 'visible' }}>
            <div style={{ borderRight: '1px solid rgba(255,255,255,.15)', flexShrink: 0 }}>
              <LocationSearch value={locationParam || location} onChange={handleLocationChange} variant="ghost" />
            </div>
            <GlobalSearch location={locationParam || location} />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>

        {/* ── Results summary ── */}
        {query && (
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0B1D3A', marginBottom: 4 }}>
              {loading ? 'Searching…' : `${total} result${total !== 1 ? 's' : ''} for "${query}"`}
            </h1>
            {locationParam && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#9AA3B5' }}>
                <MapPin size={13} /> Near {locationParam}
                <button onClick={() => router.push(`/search?q=${encodeURIComponent(query)}`)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F5A623', fontSize: 12, fontWeight: 700 }}>
                  × Clear
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Tabs ── */}
        {query && (
          <div style={{ display: 'flex', gap: 4, marginBottom: 24, overflowX: 'auto' }}>
            {TABS.map(t => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button key={t.key} onClick={() => setTab(t.key)} style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
                  border: active ? '2px solid #F5A623' : '1.5px solid #EEF1F6',
                  background: active ? '#FFFBEB' : '#fff',
                  color: active ? '#0B1D3A' : '#9AA3B5',
                  cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', whiteSpace: 'nowrap',
                }}>
                  <Icon size={13} />
                  {t.label}
                  {counts[t.key] > 0 && (
                    <span style={{ background: active ? '#F5A623' : '#EEF1F6', color: active ? '#0B1D3A' : '#5A6680', padding: '1px 7px', fontSize: 10, fontWeight: 800 }}>
                      {counts[t.key]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 36, height: 36, border: '3px solid #EEF1F6', borderTopColor: '#F5A623', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
              <p style={{ fontSize: 14, color: '#9AA3B5' }}>Searching marketplace…</p>
            </div>
          </div>
        )}

        {/* ── No results ── */}
        {!loading && query && total === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0B1D3A', marginBottom: 8 }}>No results for "{query}"</h2>
            <p style={{ fontSize: 14, color: '#9AA3B5', marginBottom: 28 }}>Try different keywords, or post a requirement to get matched with manufacturers.</p>
            <Link href="/rfq" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: '#F5A623', color: '#0B1D3A', textDecoration: 'none', fontSize: 14, fontWeight: 800 }}>
              Post Free RFQ <ArrowRight size={15} />
            </Link>
          </div>
        )}

        {/* ── Results ── */}
        {!loading && total > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

              {/* Manufacturers */}
              {(tab === 'all' || tab === 'manufacturers') && results.manufacturers?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Building2 size={16} style={{ color: '#D97706' }} /> Manufacturers <span style={{ fontSize: 12, color: '#9AA3B5', fontWeight: 600 }}>({results.manufacturers.length})</span>
                      </h2>
                      {results.manufacturers.length > 3 && <button onClick={() => setTab('manufacturers')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F5A623', fontSize: 12, fontWeight: 700 }}>View all →</button>}
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
                    {(tab === 'all' ? results.manufacturers.slice(0, 3) : results.manufacturers).map((m: any) => (
                      <ManufacturerCard key={m.id} m={m} />
                    ))}
                  </div>
                </section>
              )}

              {/* Capabilities */}
              {(tab === 'all' || tab === 'capabilities') && results.capabilities?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <Cpu size={16} style={{ color: '#059669' }} /> Capabilities
                    </h2>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(tab === 'all' ? results.capabilities.slice(0, 5) : results.capabilities).map((cap: any) => (
                      <div key={cap.id} style={{ background: '#fff', border: '1px solid #EEF1F6', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 36, height: 36, background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Cpu size={16} style={{ color: '#059669' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: '#0B1D3A' }}>{cap.name}</div>
                          {cap.category && <div style={{ fontSize: 11, color: '#9AA3B5', marginTop: 2 }}>{cap.category.industry?.name} → {cap.category.name}</div>}
                        </div>
                        <button onClick={() => router.push(`/search?q=${encodeURIComponent(cap.name)}`)}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 12px', background: '#F8F9FC', color: '#0B1D3A', border: '1px solid #EEF1F6', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
                          Find Suppliers <ArrowRight size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Categories */}
              {(tab === 'all' || tab === 'categories') && results.categories?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <LayoutGrid size={16} style={{ color: '#2563EB' }} /> Categories
                    </h2>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {results.categories.map((cat: any) => (
                      <button key={cat.id} onClick={() => router.push(`/search?q=${encodeURIComponent(cat.name)}`)}
                        style={{ background: '#fff', border: '1px solid #EEF1F6', padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', fontFamily: 'inherit', transition: 'border-color .15s' }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = '#F5A623')}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = '#EEF1F6')}>
                        <div style={{ width: 36, height: 36, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <LayoutGrid size={15} style={{ color: '#2563EB' }} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0B1D3A' }}>{cat.name}</div>
                          {cat.industry && <div style={{ fontSize: 11, color: '#9AA3B5' }}>{cat.industry.name}</div>}
                        </div>
                        <ArrowRight size={13} style={{ color: '#D8DDE8', marginLeft: 'auto' }} />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* RFQs */}
              {(tab === 'all' || tab === 'rfqs') && results.rfqs?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={16} style={{ color: '#DC2626' }} /> Active RFQs <span style={{ fontSize: 12, color: '#9AA3B5', fontWeight: 600 }}>({results.rfqs.length})</span>
                      </h2>
                      {results.rfqs.length > 4 && <button onClick={() => setTab('rfqs')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F5A623', fontSize: 12, fontWeight: 700 }}>View all →</button>}
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {(tab === 'all' ? results.rfqs.slice(0, 4) : results.rfqs).map((rfq: any) => (
                      <div key={rfq.id} style={{ background: '#fff', border: '1px solid #EEF1F6', padding: '14px 16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: STATUS_COLOR[rfq.status] || '#9AA3B5', background: `${STATUS_COLOR[rfq.status] || '#9AA3B5'}15`, padding: '2px 8px' }}>{rfq.status}</span>
                          <span style={{ fontSize: 10, color: '#9AA3B5' }}>{rfq.enquiryNumber}</span>
                        </div>
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0B1D3A', marginBottom: 8, lineHeight: 1.4 }}>{rfq.requirement}</h4>
                        {rfq.category && <span style={{ fontSize: 11, color: '#5A6680', background: '#F8F9FC', padding: '2px 8px' }}>{rfq.category.name}</span>}
                        <div style={{ marginTop: 10 }}>
                          <button onClick={() => router.push('/rfq')}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#0B1D3A', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, fontFamily: 'inherit' }}>
                            Submit Quote <ArrowRight size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Industries */}
              {(tab === 'all' || tab === 'industries') && results.industries?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <Globe size={16} style={{ color: '#7C3AED' }} /> Industries
                    </h2>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
                    {results.industries.map((ind: any) => (
                      <button key={ind.id} onClick={() => router.push(`/search?q=${encodeURIComponent(ind.name)}`)}
                        style={{ background: '#fff', border: '1px solid #EEF1F6', padding: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', fontFamily: 'inherit' }}>
                        <div style={{ width: 40, height: 40, background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Globe size={18} style={{ color: '#7C3AED' }} />
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: '#0B1D3A' }}>{ind.name}</div>
                          <div style={{ fontSize: 11, color: '#9AA3B5' }}>Explore Sector</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Logistics */}
              {(tab === 'all' || tab === 'logistics') && results.logistics?.length > 0 && (
                <section>
                  {tab === 'all' && (
                    <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1D3A', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <Truck size={16} style={{ color: '#00BCD4' }} /> Logistics Services
                    </h2>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {results.logistics.map((log: any) => (
                      <div key={log.id} style={{ background: '#fff', border: '1px solid #EEF1F6', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 18 }}>
                        <div style={{ width: 44, height: 44, background: '#E0F7FA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Truck size={20} style={{ color: '#00BCD4' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 15, fontWeight: 700, color: '#0B1D3A' }}>{log.companyName}</div>
                          <div style={{ fontSize: 12, color: '#5A6680', marginTop: 2 }}>{log.serviceDescription || 'Reliable freight & transport solutions'}</div>
                        </div>
                        <button onClick={() => router.push('/logistics/dashboard')}
                          style={{ padding: '8px 16px', background: '#0B1D3A', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
                          Get Quote
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* ── Sidebar ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: 'linear-gradient(135deg, #0B2A4A, #103A60)', padding: 20 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#F5A623', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>Can't find what you need?</div>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: '#fff', marginBottom: 8, lineHeight: 1.4 }}>Post a Requirement & get quotes from verified manufacturers</h3>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 14, lineHeight: 1.5 }}>Tell us what you need and we'll match you with suppliers within 24 hours.</p>
                <Link href="/rfq" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px', background: '#F5A623', color: '#0B1D3A', textDecoration: 'none', fontSize: 13, fontWeight: 800 }}>
                  Post Free RFQ <ArrowRight size={13} />
                </Link>
              </div>

              <div style={{ background: '#fff', border: '1px solid #EEF1F6', padding: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#9AA3B5', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>Related Searches</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {TRENDING_TERMS.map(term => (
                    <button key={term} onClick={() => router.push(`/search?q=${encodeURIComponent(term)}`)}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', background: '#F8F9FC', border: '1px solid #EEF1F6', cursor: 'pointer', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#5A6680', fontFamily: 'inherit' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#FFF9F0')}
                      onMouseLeave={e => (e.currentTarget.style.background = '#F8F9FC')}>
                      <Search size={11} style={{ color: '#D8DDE8' }} /> {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── No query — landing state ── */}
        {!query && !loading && (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0B1D3A', marginBottom: 8 }}>B2B Marketplace Search</h2>
            <p style={{ fontSize: 14, color: '#9AA3B5', maxWidth: 380, margin: '0 auto 28px' }}>Search for manufacturers, capabilities, categories, or active RFQs</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {TRENDING_TERMS.map(term => (
                <button key={term} onClick={() => router.push(`/search?q=${encodeURIComponent(term)}`)}
                  style={{ padding: '8px 18px', background: '#fff', border: '1.5px solid #EEF1F6', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#0B1D3A', fontFamily: 'inherit' }}>
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
