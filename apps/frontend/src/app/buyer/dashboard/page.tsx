'use client';
import Link from 'next/link';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useEnquiries, useQuotes, useAllCategories, useManufacturers } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { 
  Package, Star, CheckCircle2, MapPin, Clock, ArrowRight, 
  MessageSquare, BarChart2, FileText, Plus, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; 
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const safeFormat = (d: any, fmt: string) => { 
  try { return d ? format(new Date(d), fmt) : '—'; } 
  catch { return '—'; } 
};

export default function BuyerDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: enqData } = useEnquiries({ limit: 5 });
  const { data: quotesData } = useQuotes({ limit: 6 });
  const { data: mfgData } = useManufacturers({ status: 'APPROVED', limit: 4 });
  const { data: cats = [] } = useAllCategories();

  const enqs = enqData?.data ?? [];
  const quotes = quotesData?.data ?? [];
  const mfgs = mfgData?.data ?? [];

  const getCatImg = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('machining') || n.includes('cnc')) return '/hero-sparks.jpg';
    if (n.includes('molding') || n.includes('plastic')) return '/hero-laser.jpg';
    if (n.includes('casting') || n.includes('forging')) return '/hero-parts.jpg';
    if (n.includes('packaging')) return '/mfg-grow.jpg';
    // Fallback based on name length for stability
    const fallbackImgs = ['/hero-laser.jpg', '/hero-parts.jpg', '/hero-sparks.jpg', '/mfg-grow.jpg'];
    return fallbackImgs[name.length % fallbackImgs.length];
  };

  const featuredCats = cats.length > 0 ? cats.slice(0, 4).map((c: any) => ({
    name: c.name,
    img: getCatImg(c.name),
    slug: c.slug
  })) : [
    { name: 'Blow Molding', img: '/hero-laser.jpg', slug: 'blow-molding' },
    { name: 'Casting & Forging', img: '/hero-parts.jpg', slug: 'casting-forging' },
    { name: 'CNC Machining', img: '/hero-sparks.jpg', slug: 'cnc-machining' },
    { name: 'Corrugated Packaging', img: '/mfg-grow.jpg', slug: 'corrugated-packaging' },
  ];

  return (
    <BuyerLayout>
      <div className="space-y-6">
        
        {/* Live Activity Banner */}
        <div style={{ background: '#0B1D3A', padding: '16px 24px', borderLeft: `4px solid ${ACCENT}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#10B981' }} />
              <span style={{ fontSize: 11, fontWeight: 900, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Live Activity</span>
            </div>
            <p style={{ fontSize: 13, color: '#fff', fontWeight: 600, margin: 0 }}>
              {user?.buyer?.city 
                ? `Matched with ${mfgs.filter((m:any) => m.city === user.buyer.city).length || 5} verified suppliers in ${user.buyer.city}` 
                : 'Matching your requirements with 5,000+ verified manufacturers nationwide'}
            </p>
          </div>
          <button onClick={() => router.push('/buyer/messages')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: 11, fontWeight: 800, padding: '6px 12px', cursor: 'pointer' }}>
            Check Messages
          </button>
        </div>
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { icon: FileText, label: 'My RFQs', value: enqs.length, color: ACCENT },
            { icon: BarChart2, label: 'Quotations Received', value: quotes.length, color: '#7C3AED' },
            { icon: CheckCircle2, label: 'Nearby Suppliers', value: mfgs.length, color: '#10B981' },
            { icon: MessageSquare, label: 'Supplier Chats', value: 0, color: '#00BCD4' },
          ].map(s => (
            <div key={s.label} className="bg-white p-5 flex items-center gap-4" style={{ border: `1px solid ${BORDER}` }}>
              <div style={{ width: 40, height: 40, background: `${s.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                <s.icon size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: MUTED, fontWeight: 600, marginTop: 4 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Categories Section */}
        <div className="bg-white p-6" style={{ border: `1px solid ${BORDER}` }}>
          <div className="flex items-center justify-between mb-6">
            <h2 style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>Categories You May Like</h2>
            <Link href="/manufacturers" style={{ fontSize: 12, color: ACCENT, fontWeight: 700, textDecoration: 'none' }}>View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredCats.map(cat => (
              <div key={cat.name} className="group cursor-pointer">
                <div className="h-32 mb-3 overflow-hidden relative">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <p className="text-center" style={{ fontSize: 13, fontWeight: 800, color: NAV_BG, marginBottom: 12 }}>{cat.name}</p>
                <button onClick={() => router.push('/rfq')} style={{ width: '100%', background: ACCENT, color: NAV_BG, border: 'none', padding: '8px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                  Get Quotes
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Enquiries */}
          <div className="bg-white p-6" style={{ border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>My RFQs</h2>
                <Link href="/buyer/enquiries" style={{ fontSize: 12, color: ACCENT, fontWeight: 700, textDecoration: 'none' }}>View All</Link>
              </div>
              <Link href="/rfq" style={{ background: ACCENT, color: NAV_BG, padding: '6px 12px', fontSize: 11, fontWeight: 800, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={14} /> New RFQ
              </Link>
            </div>
            <div className="space-y-3">
              {enqs.length === 0 ? (
                <p style={{ color: MUTED, fontSize: 13 }}>No active RFQs found.</p>
              ) : (
                enqs.map((e: any) => (
                  <div key={e.id} className="p-4 flex items-center justify-between" style={{ border: `1px solid ${BORDER}`, borderLeft: e.status === 'MATCHED' ? `4px solid #10B981` : `1px solid ${BORDER}` }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 800, color: NAV_BG, margin: 0 }}>{e.requirement}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>{e.enquiryNumber} · {safeFormat(e.createdAt, 'MMM d')}</p>
                        {e.marketplaceLocation && (
                           <div className="flex items-center gap-1" style={{ fontSize: 10, color: ACCENT, fontWeight: 700 }}>
                             <MapPin size={10} /> {e.marketplaceLocation}
                           </div>
                        )}
                      </div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 900, padding: '4px 8px', background: e.status === 'MATCHED' ? '#ECFDF5' : '#EFF6FF', color: e.status === 'MATCHED' ? '#10B981' : '#3B82F6' }}>{e.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Latest Quotes */}
          <div className="bg-white p-6" style={{ border: `1px solid ${BORDER}` }}>
             <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>Quotations Received</h2>
              <Link href="/buyer/quotes" style={{ fontSize: 12, color: ACCENT, fontWeight: 700, textDecoration: 'none' }}>Compare All</Link>
            </div>
            <div className="space-y-3">
              {quotes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div style={{ color: '#E2E8F0', marginBottom: 12 }}>
                    <BarChart2 size={40} />
                  </div>
                  <p style={{ fontSize: 13, color: MUTED, fontWeight: 600 }}>No quotes received yet</p>
                </div>
              ) : (
                quotes.map((q: any) => (
                  <div key={q.id} className="p-4 flex items-center justify-between" style={{ border: `1px solid ${BORDER}` }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 800, color: NAV_BG, margin: 0 }}>{q.manufacturer?.companyName}</p>
                      <p style={{ fontSize: 11, color: MUTED, margin: '2px 0 0' }}>{q.enquiry?.enquiryNumber} · ₹{q.totalAmount?.toLocaleString() || '0'}</p>
                    </div>
                    <div className="text-right">
                      <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', background: q.status === 'ACCEPTED' ? '#ECFDF5' : '#F8F9FC', color: q.status === 'ACCEPTED' ? '#10B981' : NAV_BG }}>{q.status}</span>
                      <button onClick={() => router.push(`/buyer/quotes/${q.id}`)} style={{ display: 'block', fontSize: 11, color: ACCENT, fontWeight: 700, background: 'none', border: 'none', padding: 0, marginTop: 4, cursor: 'pointer' }}>View Details</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Verified Manufacturers */}
        <div className="bg-white p-6" style={{ border: `1px solid ${BORDER}` }}>
          <div className="flex items-center justify-between mb-6">
            <h2 style={{ fontSize: 16, fontWeight: 800, color: NAV_BG }}>Nearby Verified Suppliers</h2>
            <Link href="/manufacturers" style={{ fontSize: 12, color: ACCENT, fontWeight: 700, textDecoration: 'none' }}>View All →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mfgs.map((m: any) => (
              <div key={m.id} className="p-4 flex items-center justify-between" style={{ border: `1px solid ${BORDER}` }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 800, color: NAV_BG, margin: 0 }}>{m.companyName}</p>
                  <p style={{ fontSize: 11, color: MUTED, margin: '2px 0 0' }}>{m.location}</p>
                  <div className="flex gap-2 mt-2">
                    {m.categories?.slice(0, 2).map((c: any) => (
                      <span key={c.category.id} style={{ fontSize: 9, fontWeight: 700, padding: '2px 6px', background: '#F8F9FC', color: NAV_BG, border: `1px solid ${BORDER}` }}>
                        {c.category.name}
                      </span>
                    ))}
                  </div>
                </div>
                <CheckCircle2 size={18} color="#10B981" />
              </div>
            ))}
          </div>
        </div>

      </div>
    </BuyerLayout>
  );
}
