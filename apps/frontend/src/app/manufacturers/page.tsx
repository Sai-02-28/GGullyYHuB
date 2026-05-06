'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Star, CheckCircle2, Clock, ArrowLeft, Filter, X, ChevronDown } from 'lucide-react';
import { useManufacturers, useAllCategories, useIndustries } from '@/hooks/useApi';

export default function ManufacturersPage() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('loc') || '');

  useEffect(() => {
    const q = searchParams.get('q');
    const loc = searchParams.get('loc');
    if (q) setSearch(q);
    if (loc) setLocationFilter(loc);
  }, [searchParams]);
  const [dSearch, setDSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  const { data: cats = [] } = useAllCategories();
  const { data: industries = [] } = useIndustries();
  const { data, isLoading } = useManufacturers({ search: dSearch || undefined, status: 'APPROVED', limit: 12 });
  const mfgs = data?.data ?? [];

  // Client-side additional filtering
  const filtered = mfgs.filter((m: any) => {
    if (selectedLocation && !m.location?.toLowerCase().includes(selectedLocation.toLowerCase())) return false;
    if (selectedCategory && !m.categories?.some((mc: any) => mc.category?.id === selectedCategory)) return false;
    return true;
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__ms);
    (window as any).__ms = setTimeout(() => setDSearch(v), 350);
  };

  const activeFilters = [selectedCategory, selectedIndustry, selectedLocation].filter(Boolean).length;

  const locations = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Coimbatore'];

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: '#0B1D3A', padding: '48px 0 32px' }}>
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold mb-5 transition-colors hover:text-orange-400" style={{ color: 'rgba(255,255,255,.6)' }}>
            <ArrowLeft className="w-4 h-4" />Back to Home
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">Find Verified Manufacturers</h1>
          <p style={{ color: 'rgba(255,255,255,.6)' }} className="mb-6">5,000+ verified manufacturers across India</p>
          <div className="flex gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
              <input value={search} onChange={e => handleSearch(e.target.value)}
                placeholder="Search by company, product, or location..."
                className="inp pl-11 w-full" />
            </div>
            <button
              onClick={() => setShowFilter(v => !v)}
              className="btn btn-primary flex-shrink-0 relative"
              style={{ background: showFilter ? '#D48A0F' : '#F5A623' }}>
              <Filter className="w-4 h-4" />Filter
              {activeFilters > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full text-xs font-black flex items-center justify-center"
                  style={{ background: '#E91E63', color: 'white' }}>{activeFilters}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Filter Panel */}
        {showFilter && (
          <div className="bg-white rounded-2xl p-6 mb-6" style={{ border: '1px solid #EEF1F6', boxShadow: '0 4px 16px rgba(11,29,58,.08)' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold" style={{ color: '#0B1D3A' }}>Filter Manufacturers</h3>
              <button onClick={() => setShowFilter(false)} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
                <X className="w-4 h-4" style={{ color: '#9AA3B5' }} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="lbl mb-2">Category</label>
                <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="inp">
                  <option value="">All Categories</option>
                  {(cats as any[]).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="lbl mb-2">Industry</label>
                <select value={selectedIndustry} onChange={e => setSelectedIndustry(e.target.value)} className="inp">
                  <option value="">All Industries</option>
                  {(industries as any[]).map((i: any) => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>
              <div>
                <label className="lbl mb-2">Location</label>
                <select value={selectedLocation} onChange={e => setSelectedLocation(e.target.value)} className="inp">
                  <option value="">All Locations</option>
                  {locations.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setSelectedCategory(''); setSelectedIndustry(''); setSelectedLocation(''); }} className="btn btn-ghost btn-sm">Clear Filters</button>
              <button onClick={() => setShowFilter(false)} className="btn btn-primary btn-sm">Apply Filters</button>
            </div>
          </div>
        )}

        {/* Active filter tags */}
        {activeFilters > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {selectedCategory && <span className="tag flex items-center gap-1">{(cats as any[]).find((c:any) => c.id === selectedCategory)?.name} <button onClick={() => setSelectedCategory('')} className="hover:opacity-70"><X className="w-3 h-3" /></button></span>}
            {selectedLocation && <span className="tag flex items-center gap-1">{selectedLocation} <button onClick={() => setSelectedLocation('')} className="hover:opacity-70"><X className="w-3 h-3" /></button></span>}
          </div>
        )}

        {/* Results count */}
        <p className="text-sm font-semibold mb-5" style={{ color: '#9AA3B5' }}>
          {isLoading ? 'Loading...' : `${filtered.length} manufacturer${filtered.length !== 1 ? 's' : ''} found`}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5" style={{ border: '1px solid #EEF1F6' }}>
              <div className="shim h-5 w-2/3 mb-3" /><div className="shim h-4 w-1/2 mb-4" />
              {Array(3).fill(0).map((_, j) => <div key={j} className="shim h-3 w-full mb-2" />)}
            </div>
          )) : filtered.length === 0 ? (
            <div className="col-span-3 text-center py-16" style={{ color: '#9AA3B5' }}>
              <Filter className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No manufacturers found matching your criteria</p>
              <button onClick={() => { setSelectedCategory(''); setSelectedIndustry(''); setSelectedLocation(''); setSearch(''); setDSearch(''); }} className="btn btn-outline-navy btn-sm mt-3">Clear Filters</button>
            </div>
          ) : filtered.map((m: any) => (
            <div key={m.id} className="card group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>{m.companyName}</h3>
                  <div className="flex items-center gap-1 mt-1 text-xs" style={{ color: '#9AA3B5' }}>
                    <MapPin className="w-3 h-3" />{m.location}
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#2ECC71' }} />
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {m.categories?.slice(0, 2).map((mc: any) => <span key={mc.category?.id} className="tag">{mc.category?.name}</span>)}
                {m.capabilities?.slice(0, 2).map((mc: any) => <span key={mc.capability?.id} className="tag">{mc.capability?.name}</span>)}
              </div>
              {m.description && <p className="text-xs mb-3 line-clamp-2" style={{ color: '#9AA3B5' }}>{m.description}</p>}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 text-xs" style={{ color: '#9AA3B5' }}><Clock className="w-3 h-3" />Avg. 3 hours</div>
                <div className="flex items-center gap-1 text-xs font-bold" style={{ color: '#0B1D3A' }}>
                  <Star className="w-3.5 h-3.5" style={{ color: '#F5A623', fill: '#F5A623' }} />4.8/5.0
                </div>
              </div>
              <Link href="/rfq">
                <button className="btn btn-primary w-full btn-sm">Contact Supplier</button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
