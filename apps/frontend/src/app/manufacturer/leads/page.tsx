'use client';
import { useEnquiries } from '@/hooks/useApi';
import { Search, MapPin, Package, Clock, Filter, Eye, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


export default function ManufacturerLeadsPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useEnquiries({ limit: 20 });
  const leads = data?.data ?? [];

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>My Leads (RFQ)</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Browse and quote on enquiries matching your capabilities.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                placeholder="Search leads..." 
                className="inp pl-10 w-64"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-ghost px-3"><Filter className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {isLoading ? Array(5).fill(0).map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-none border border-gray-100 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/4 mb-3" />
              <div className="h-6 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-1/2" />
            </div>
          )) : leads.length === 0 ? (
            <div className="bg-white rounded-none p-20 text-center border border-dashed border-gray-300">
               <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
               <p className="text-gray-500 font-medium">No enquiries matched your categories yet.</p>
               <p className="text-xs text-gray-400 mt-1">We'll notify you as soon as a buyer posts a matching requirement.</p>
            </div>
          ) : leads.map((lead: any) => (
            <div key={lead.id} className="bg-white p-6 rounded-none border border-gray-100 shadow-sm hover:border-orange-200 transition-all group">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="tag">{lead.category?.name}</span>
                    <span className="text-[10px] font-bold text-gray-400 font-mono tracking-tighter" style={{ background: '#F8F9FC', padding: '2px 6px', borderRadius: 0 }}>
                      {lead.enquiryNumber}
                    </span>
                  </div>
                  <h2 className="text-lg font-black mb-3 group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>
                    {lead.requirement}
                  </h2>
                  <div className="grid grid-cols-3 gap-6 mb-6">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-none bg-blue-50 flex items-center justify-center text-blue-600">
                         <Package className="w-4 h-4" />
                       </div>
                       <div>
                         <p className="text-[10px] font-bold uppercase text-gray-400">Quantity</p>
                         <p className="text-xs font-bold text-gray-700">{lead.quantity}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-none bg-orange-50 flex items-center justify-center text-orange-600">
                         <MapPin className="w-4 h-4" />
                       </div>
                       <div>
                         <p className="text-[10px] font-bold uppercase text-gray-400">Location</p>
                         <p className="text-xs font-bold text-gray-700">{lead.location || 'India'}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-none bg-green-50 flex items-center justify-center text-green-600">
                         <Clock className="w-4 h-4" />
                       </div>
                       <div>
                         <p className="text-[10px] font-bold uppercase text-gray-400">Posted On</p>
                         <p className="text-xs font-bold text-gray-700">{safeFormat(lead.createdAt, 'MMM d, yyyy')}</p>
                       </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                   <Link href={`/manufacturer/leads/${lead.id}`}>
                     <button className="btn btn-primary w-full shadow-sm">
                       Quote Now <ArrowRight className="w-4 h-4" />
                     </button>
                   </Link>
                   <button className="btn btn-ghost w-full text-xs">Save for Later</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
  );
}
