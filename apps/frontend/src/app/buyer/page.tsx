'use client';
import Link from 'next/link';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useEnquiries, useQuotes, useAllCategories, useManufacturers } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { Package, Star, CheckCircle2, MapPin, Clock, ArrowRight, MessageSquare, BarChart2, FileText, Truck } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const STATUS_COLORS: Record<string,string> = { NEW:'#2563EB', MATCHED:'#7C3AED', IN_PROGRESS:'#C2410C', CLOSED:'#5A6680', DRAFT:'#9AA3B5' };
const BDG: Record<string,string> = { NEW:'badge-new', MATCHED:'badge-matched', IN_PROGRESS:'badge-inprogress', CLOSED:'badge-closed' };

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

  const featuredCats = [
    { name: 'CNC Machining', img: '/hero-laser.jpg' },
    { name: 'Metal Fabrication', img: '/hero-parts.jpg' },
    { name: 'Injection Molding', img: '/hero-sparks.jpg' },
    { name: 'PCB Assembly', img: '/mfg-grow.jpg' },
  ];

  return (
    <BuyerLayout>
      <div className="space-y-5">
        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: FileText, label: 'My Enquiries', value: enqs.length, color: '#F5A623', bg: '#FFF4DC', href: '/buyer/enquiries' },
            { icon: BarChart2, label: 'Quotes Received', value: quotes.length, color: '#7C3AED', bg: '#F5F3FF', href: '/buyer/quotes' },
            { icon: CheckCircle2, label: 'Active Suppliers', value: mfgs.length, color: '#16A34A', bg: '#EDFAF4', href: '/manufacturers' },
            { icon: MessageSquare, label: 'Messages', value: 0, color: '#0891B2', bg: '#E0F7FA', href: '/buyer/messages' },
          ].map(s => (
            <div key={s.label} onClick={() => router.push(s.href)}
              className="bg-white rounded-xl p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5"
              style={{ border: '1px solid #EEF1F6' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                  <s.icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-2xl font-black" style={{ color: '#0B1D3A' }}>{s.value}</p>
                  <p className="text-xs font-medium" style={{ color: '#9AA3B5' }}>{s.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Categories you may like */}
        <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Categories You May Like</h2>
            <Link href="/manufacturers" className="text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all" style={{ color: '#F5A623' }}>
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {featuredCats.map(cat => (
              <div key={cat.name} className="cursor-pointer group" onClick={() => router.push('/manufacturers')}>
                <div className="relative h-28 rounded-xl overflow-hidden mb-2">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute inset-0" style={{ background: 'rgba(11,29,58,.3)' }} />
                </div>
                <p className="text-xs font-bold text-center group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>{cat.name}</p>
                <button onClick={e => { e.stopPropagation(); router.push('/rfq'); }} className="btn btn-primary w-full mt-1.5" style={{ fontSize: '11px', padding: '5px 8px' }}>
                  Get Quotes
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Recent Enquiries */}
          <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #EEF1F6' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Recent Enquiries</h2>
              <div className="flex gap-2">
                <Link href="/buyer/enquiries" className="text-xs font-bold" style={{ color: '#F5A623' }}>View All</Link>
                <Link href="/rfq" className="btn btn-primary btn-sm" style={{ fontSize: '11px', padding: '5px 10px' }}>+ New RFQ</Link>
              </div>
            </div>
            {enqs.length === 0 ? (
              <div className="text-center py-8">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-20" style={{ color: '#9AA3B5' }} />
                <p className="text-sm font-medium mb-3" style={{ color: '#9AA3B5' }}>No enquiries yet</p>
                <Link href="/rfq" className="btn btn-primary btn-sm">Post Your First RFQ</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {enqs.slice(0, 4).map((e: any) => (
                  <Link key={e.id} href="/buyer/enquiries">
                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-orange-50 transition-all" style={{ border: '1px solid #EEF1F6' }}>
                      <div>
                        <p className="font-bold text-sm truncate max-w-[200px]" style={{ color: '#0B1D3A' }}>{e.requirement}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{e.enquiryNumber} · {safeFormat(e.createdAt, 'MMM d')}</p>
                      </div>
                      <span className={`badge ${BDG[e.status] || 'badge-new'} text-xs`}>{e.status.replace('_', ' ')}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Quotes */}
          <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #EEF1F6' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Latest Quotes</h2>
              <Link href="/buyer/quotes" className="text-xs font-bold" style={{ color: '#F5A623' }}>Compare All</Link>
            </div>
            {quotes.length === 0 ? (
              <div className="text-center py-8">
                <BarChart2 className="w-10 h-10 mx-auto mb-2 opacity-20" style={{ color: '#9AA3B5' }} />
                <p className="text-sm font-medium" style={{ color: '#9AA3B5' }}>No quotes received yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {quotes.slice(0, 4).map((q: any) => (
                  <div key={q.id} className="flex items-center justify-between p-3 rounded-xl" style={{ border: '1px solid #EEF1F6' }}>
                    <div>
                      <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{q.manufacturer?.companyName}</p>
                      <p className="text-xs" style={{ color: '#9AA3B5' }}>{q.deliveryDays ? `${q.deliveryDays} days delivery` : 'No delivery date'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-base" style={{ color: '#F5A623' }}>₹{q.amount.toLocaleString('en-IN')}</p>
                      <span className="text-xs font-semibold" style={{ color: q.status === 'ACCEPTED' ? '#16A34A' : '#9AA3B5' }}>{q.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Verified Manufacturers */}
        <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Verified Manufacturers</h2>
            <Link href="/manufacturers" className="text-xs font-bold flex items-center gap-1" style={{ color: '#F5A623' }}>View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {mfgs.slice(0, 4).map((m: any) => (
              <div key={m.id} className="p-3 rounded-xl hover:bg-orange-50 transition-all" style={{ border: '1px solid #EEF1F6' }}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{m.companyName}</p>
                    <p className="text-xs flex items-center gap-1" style={{ color: '#9AA3B5' }}><MapPin className="w-3 h-3" />{m.location}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {m.categories?.slice(0, 2).map((mc: any) => <span key={mc.category?.id} className="tag">{mc.category?.name}</span>)}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => router.push('/rfq')} className="btn btn-primary flex-1" style={{ fontSize: '11px', padding: '5px 8px' }}>Get Quotes</button>
                  <Link href="/buyer/messages" className="btn btn-ghost flex-1 text-center" style={{ fontSize: '11px', padding: '5px 8px' }}>Chat</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BuyerLayout>
  );
}
