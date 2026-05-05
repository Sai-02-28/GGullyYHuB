'use client';
import { useEnquiries, useQuotes } from '@/hooks/useApi';
import { 
  TrendingUp, Users, MessageSquare, ClipboardCheck, 
  ArrowRight, Clock, Star, Factory, Package
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


export default function ManufacturerDashboard() {
  const { data: enqData } = useEnquiries({ limit: 5 });
  const { data: quotes = [] } = useQuotes({ limit: 5 });
  
  const leads = enqData?.data ?? [];
  
  return (
    <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Manufacturer Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage your leads, quotes and growth on GullyHub.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'New Leads', value: leads.length, color: '#2563EB', bg: '#EFF6FF', icon: TrendingUp },
            { label: 'Pending Quotes', value: quotes.filter(q => q.status === 'PENDING').length, color: '#F5A623', bg: '#FFF4DC', icon: ClipboardCheck },
            { label: 'Completed Orders', value: 0, color: '#16A34A', bg: '#EDFAF4', icon: Factory },
            { label: 'Avg Rating', value: '4.8', color: '#7C3AED', bg: '#F5F3FF', icon: Star },
          ].map(s => (
            <div key={s.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                  <s.icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#9AA3B5' }}>{s.label}</p>
                  <p className="text-2xl font-black mt-0.5" style={{ color: '#0B1D3A' }}>{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Leads */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg" style={{ color: '#0B1D3A' }}>New Leads for You</h2>
              <Link href="/manufacturer/leads" className="text-xs font-bold text-orange-500 hover:underline">View All Leads →</Link>
            </div>
            <div className="space-y-3">
              {leads.length === 0 ? (
                <div className="text-center py-10 grayscale opacity-40">
                  <Package className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm font-medium">No new leads matched yet</p>
                </div>
              ) : leads.map((lead: any) => (
                <Link key={lead.id} href={`/manufacturer/leads/${lead.id}`}>
                  <div className="p-4 rounded-xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-all">
                    <div className="flex items-start justify-between mb-2">
                       <span className="tag">{lead.category?.name}</span>
                       <span className="text-[10px] font-bold text-gray-400 font-mono">{lead.enquiryNumber}</span>
                    </div>
                    <h3 className="font-bold text-sm mb-2" style={{ color: '#0B1D3A' }}>{lead.requirement}</h3>
                    <div className="flex items-center gap-3 text-xs" style={{ color: '#9AA3B5' }}>
                      <span className="flex items-center gap-1"><Package className="w-3 h-3" /> {lead.quantity}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {safeFormat(lead.createdAt, 'MMM d')}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Active Quotes */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg" style={{ color: '#0B1D3A' }}>Your Active Quotes</h2>
              <Link href="/manufacturer/quotes" className="text-xs font-bold text-orange-500 hover:underline">Manage Quotes →</Link>
            </div>
            <div className="space-y-3">
              {quotes.length === 0 ? (
                <div className="text-center py-10 grayscale opacity-40">
                  <ClipboardCheck className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm font-medium">You haven't submitted any quotes yet</p>
                </div>
              ) : quotes.map((q: any) => (
                <div key={q.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{q.enquiry?.requirement}</p>
                    <span className={`badge ${q.status === 'ACCEPTED' ? 'badge-approved' : 'badge-pending'}`}>{q.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black" style={{ color: '#F5A623' }}>₹{q.amount.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-400">{q.deliveryDays} days delivery</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
  );
}
