'use client';
import Link from 'next/link';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useEnquiries } from '@/hooks/useApi';
import { Package, ArrowRight, MapPin, Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string,string> = { DRAFT:'badge-closed', NEW:'badge-new', MATCHED:'badge-matched', IN_PROGRESS:'badge-inprogress', CLOSED:'badge-closed' };
const LBLS: Record<string,string> = { DRAFT:'Draft', NEW:'New', MATCHED:'Matched', IN_PROGRESS:'In Progress', CLOSED:'Closed' };

export default function BuyerEnquiriesPage() {
  const { data, isLoading } = useEnquiries({ limit: 50 });
  const enqs = data?.data ?? [];

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>My Enquiries</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Track all your manufacturing requirements</p>
          </div>
          <Link href="/rfq" className="btn btn-primary"><Plus className="w-4 h-4" />Post New RFQ</Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array(4).fill(0).map((_,i) => <div key={i} className="bg-white rounded-none p-5" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-5 w-2/3 mb-3" /><div className="shim h-4 w-1/3" /></div>)}</div>
        ) : enqs.length === 0 ? (
          <div className="bg-white rounded-none p-16 text-center" style={{ border: '1px solid #EEF1F6' }}>
            <Package className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: '#9AA3B5' }} />
            <p className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>No enquiries yet</p>
            <p className="text-sm mb-5" style={{ color: '#9AA3B5' }}>Post your first manufacturing requirement to get quotes</p>
            <Link href="/rfq" className="btn btn-primary">Post Your First RFQ <ArrowRight className="w-4 h-4" /></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {enqs.map((e: any) => (
              <div key={e.id} className="bg-white rounded-none p-5" style={{ border: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.04)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-black font-mono" style={{ color: '#F5A623' }}>{e.enquiryNumber}</span>
                      <span className={`badge ${BDG[e.status] || 'badge-new'}`}>{LBLS[e.status] ?? e.status}</span>
                    </div>
                    <h3 className="font-bold text-base mb-2" style={{ color: '#0B1D3A' }}>{e.requirement}</h3>
                    <div className="flex flex-wrap gap-3 text-xs" style={{ color: '#9AA3B5' }}>
                      {e.category && <span className="flex items-center gap-1"><span className="tag">{e.category.name}</span></span>}
                      <span className="flex items-center gap-1"><Package className="w-3 h-3" />{e.quantity}</span>
                      {e.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{e.location}</span>}
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{safeFormat(e.createdAt, 'MMM d, yyyy')}</span>
                    </div>
                    {e.budgetMin && e.budgetMax && (
                      <p className="text-sm mt-2 font-semibold" style={{ color: '#5A6680' }}>
                        Budget: ₹{e.budgetMin.toLocaleString('en-IN')} – ₹{e.budgetMax.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs mb-2" style={{ color: '#9AA3B5' }}>
                      {e.matchedManufacturers?.length ?? 0} matched
                    </p>
                    <Link href="/buyer/quotes" className="btn btn-primary btn-sm">View Quotes <ArrowRight className="w-3.5 h-3.5" /></Link>
                  </div>
                </div>
                {/* Timeline */}
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid #EEF1F6' }}>
                  <div className="flex items-center gap-2">
                    {['DRAFT', 'NEW', 'MATCHED', 'IN_PROGRESS', 'CLOSED'].map((s, i, arr) => {
                      const statusOrder = { DRAFT: 0, NEW: 1, MATCHED: 2, IN_PROGRESS: 3, CLOSED: 4 };
                      const currentOrder = statusOrder[e.status as keyof typeof statusOrder] ?? 0;
                      const thisOrder = statusOrder[s as keyof typeof statusOrder];
                      const done = thisOrder <= currentOrder;
                      return (
                        <div key={s} className="flex items-center gap-2 flex-1">
                          <div className="flex flex-col items-center">
                            <div className="w-5 h-5 rounded-none flex items-center justify-center text-xs font-black transition-all"
                              style={{ background: done ? '#F5A623' : '#EEF1F6', color: done ? '#0B1D3A' : '#9AA3B5' }}>
                              {done ? '✓' : i + 1}
                            </div>
                            <span className="text-xs mt-1 whitespace-nowrap hidden sm:block" style={{ color: done ? '#F5A623' : '#9AA3B5', fontSize: '10px' }}>{LBLS[s]}</span>
                          </div>
                          {i < arr.length - 1 && <div className="flex-1 h-0.5 hidden sm:block" style={{ background: done && thisOrder < currentOrder ? '#F5A623' : '#EEF1F6' }} />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BuyerLayout>
  );
}
