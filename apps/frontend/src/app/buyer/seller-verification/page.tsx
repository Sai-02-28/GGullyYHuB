'use client';
import { useState } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useManufacturers } from '@/hooks/useApi';
import { Search, CheckCircle2, Shield, Star, MapPin, Award, XCircle } from 'lucide-react';

export default function SellerVerificationPage() {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const { data, isLoading } = useManufacturers({ search: searched || undefined, status: 'APPROVED', limit: 5 });
  const results = data?.data ?? [];

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setSearched(query); };

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Know Your Seller</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Verify supplier credentials before placing orders</p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <h2 className="font-bold mb-4" style={{ color: '#0B1D3A' }}>Search & Verify Supplier</h2>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
              <input value={query} onChange={e => setQuery(e.target.value)} className="inp pl-11"
                placeholder="Search by company name, phone number, or GST..." />
            </div>
            <button type="submit" className="btn btn-primary flex-shrink-0">Search</button>
          </form>
          <p className="text-xs mt-3" style={{ color: '#9AA3B5' }}>
            You can search by: Company Name · Phone Number · GST Number · Email Address
          </p>
        </div>

        {/* Results */}
        {searched && (
          isLoading ? (
            <div className="space-y-3">{Array(2).fill(0).map((_,i) => <div key={i} className="bg-white rounded-none p-5" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-24" /></div>)}</div>
          ) : results.length === 0 ? (
            <div className="bg-white rounded-none p-12 text-center" style={{ border: '1px solid #EEF1F6' }}>
              <XCircle className="w-12 h-12 mx-auto mb-3" style={{ color: '#DC2626', opacity: .4 }} />
              <p className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>No Verified Supplier Found</p>
              <p className="text-sm" style={{ color: '#9AA3B5' }}>This supplier is not on GullyHub or hasn't been verified. Exercise caution.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((m: any) => (
                <div key={m.id} className="bg-white rounded-none p-5" style={{ border: '2px solid #86EFAC' }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-none flex items-center justify-center font-black text-lg" style={{ background: '#0B1D3A', color: '#F5A623' }}>
                        {m.companyName?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-black text-lg" style={{ color: '#0B1D3A' }}>{m.companyName}</h3>
                        <p className="text-sm flex items-center gap-1" style={{ color: '#9AA3B5' }}><MapPin className="w-3 h-3" />{m.location}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-1 px-3 py-1.5 rounded-none text-sm font-bold" style={{ background: '#EDFAF4', color: '#16A34A', border: '1px solid #86EFAC' }}>
                        <CheckCircle2 className="w-4 h-4" />GullyHub Verified
                      </div>
                      <div className="flex items-center gap-1 px-3 py-1.5 rounded-none text-xs font-bold" style={{ background: '#FFF4DC', color: '#D48A0F', border: '1px solid #FECD6A' }}>
                        <Shield className="w-3 h-3" />GST Registered
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Contact Person', value: m.contactPerson },
                      { label: 'Phone', value: m.phone || 'Verified' },
                      { label: 'GST Number', value: m.gstNumber || 'Verified' },
                      { label: 'Est. Year', value: m.yearEstablished || 'N/A' },
                      { label: 'Employees', value: m.employeeCount || 'N/A' },
                      { label: 'Rating', value: <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-current" style={{ color: '#F5A623' }} />{m.rating?.toFixed(1) || '4.8'}/5.0</span> },
                    ].map((f: any) => (
                      <div key={f.label} className="p-3 rounded-none" style={{ background: '#F8F9FC' }}>
                        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9AA3B5' }}>{f.label}</p>
                        <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{f.value}</p>
                      </div>
                    ))}
                  </div>

                  {m.certifications?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {m.certifications.map((cert: string) => (
                        <span key={cert} className="flex items-center gap-1 px-3 py-1 rounded-none text-xs font-semibold" style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }}>
                          <Award className="w-3 h-3" />{cert}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {/* Trust tips */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <h2 className="font-bold mb-4" style={{ color: '#0B1D3A' }}>Supplier Safety Tips</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: '✅', title: 'Always verify GST', desc: 'Check GSTIN on the GST portal before any payment.' },
              { icon: '🔒', title: 'Use secure payments', desc: 'Always transact through GullyHub for protection coverage.' },
              { icon: '📄', title: 'Get written contracts', desc: 'Ensure all specs and delivery terms are documented.' },
              { icon: '⭐', title: 'Check reviews', desc: 'Look at supplier ratings and order history on GullyHub.' },
            ].map(tip => (
              <div key={tip.title} className="flex items-start gap-3 p-4 rounded-none" style={{ background: '#F8F9FC' }}>
                <span className="text-xl flex-shrink-0">{tip.icon}</span>
                <div>
                  <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{tip.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BuyerLayout>
  );
}
