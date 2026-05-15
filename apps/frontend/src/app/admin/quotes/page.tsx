'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { quotesApi, enquiriesApi } from '@/lib/api';
import { BarChart2, CheckCircle2, Clock, XCircle, Star, Search, Filter } from 'lucide-react';

const STATUS_CFG: Record<string,{label:string;cls:string}> = {
  PENDING:  { label:'Pending',  cls:'badge-new' },
  VIEWED:   { label:'Viewed',   cls:'badge-matched' },
  ACCEPTED: { label:'Accepted', cls:'badge-approved' },
  REJECTED: { label:'Rejected', cls:'badge-rejected' },
  EXPIRED:  { label:'Expired',  cls:'badge-closed' },
};

export default function AdminQuotesPage() {
  const [enquiryFilter, setEnquiryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const { data: quotesData, isLoading } = useQuery({
    queryKey: ['admin-quotes', enquiryFilter, statusFilter],
    queryFn: () => quotesApi.getAll({
      enquiryId: enquiryFilter || undefined,
      status: statusFilter || undefined,
    }),
    refetchInterval: 5000,
  });

  const { data: enquiriesData } = useQuery({
    queryKey: ['enquiries-list'],
    queryFn: () => enquiriesApi.getAll({ limit: 100 }),
  });

  const quotesRaw = quotesData;
  const quotes: any[] = Array.isArray(quotesRaw) ? quotesRaw : (quotesRaw?.data ?? []);
  const enquiries: any[] = Array.isArray(enquiriesData) ? enquiriesData : (enquiriesData?.data ?? []);

  const filtered = quotes.filter(q => {
    if (!search) return true;
    const s = search.toLowerCase();
    return q.manufacturer?.companyName?.toLowerCase().includes(s) ||
           q.enquiry?.requirement?.toLowerCase().includes(s) ||
           q.enquiry?.enquiryNumber?.includes(s);
  });

  const totalAmt = quotes.reduce((s, q) => s + (q.amount || 0), 0);
  const accepted = quotes.filter(q => q.status === 'ACCEPTED');
  const acceptedAmt = accepted.reduce((s, q) => s + (q.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color:'#0B1D3A' }}>Quote Management</h1>
        <p className="text-sm mt-1" style={{ color:'#9AA3B5' }}>All manufacturer quotes across all enquiries</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label:'Total Quotes',    value: quotes.length,    color:'#0B1D3A', icon:BarChart2 },
          { label:'Accepted',        value: accepted.length,  color:'#10B981', icon:CheckCircle2 },
          { label:'Pending',         value: quotes.filter(q=>q.status==='PENDING').length, color:'#F59E0B', icon:Clock },
          { label:'Total Value (₹)', value:`₹${totalAmt.toLocaleString()}`, color:'#3B82F6', icon:BarChart2 },
        ].map(s => (
          <div key={s.label} className="admin-stat">
            <s.icon className="w-4 h-4 mb-1" style={{ color:s.color }} />
            <p className="text-2xl font-black" style={{ color:s.color }}>{s.value}</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color:'#9AA3B5' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color:'#9AA3B5' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search supplier or requirement..."
            className="inp inp-icon" style={{ minWidth:240 }} />
        </div>
        <select value={enquiryFilter} onChange={e => setEnquiryFilter(e.target.value)}
          className="inp" style={{ width:'auto', minWidth:200 }}>
          <option value="">All Enquiries</option>
          {enquiries.map((e: any) => (
            <option key={e.id} value={e.id}>#{e.enquiryNumber} — {e.requirement?.slice(0,30)}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="inp" style={{ width:'auto' }}>
          <option value="">All Statuses</option>
          {Object.entries(STATUS_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-none overflow-hidden" style={{ border:'1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                {['Enquiry', 'Manufacturer', 'Rating', 'Amount', 'Delivery', 'Valid Until', 'Status', 'Submitted'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(5).fill(0).map((_,i) => (
                  <tr key={i}>{Array(8).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-20"/></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12" style={{ color:'#9AA3B5' }}>
                    <BarChart2 className="w-8 h-8 mx-auto mb-2 opacity-30"/>
                    No quotes found
                  </td>
                </tr>
              ) : filtered.map((q: any) => {
                const st = STATUS_CFG[q.status] ?? STATUS_CFG.PENDING;
                return (
                  <tr key={q.id}>
                    <td>
                      <p className="text-sm font-semibold" style={{ color:'#0B1D3A' }}>#{q.enquiry?.enquiryNumber}</p>
                      <p className="text-xs truncate max-w-[140px]" style={{ color:'#9AA3B5' }}>{q.enquiry?.requirement}</p>
                    </td>
                    <td>
                      <p className="text-sm font-semibold" style={{ color:'#0B1D3A' }}>{q.manufacturer?.companyName}</p>
                      <p className="text-xs" style={{ color:'#9AA3B5' }}>{q.manufacturer?.location}</p>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3" style={{ color:'#F5A623', fill:'#F5A623' }}/>
                        <span className="text-sm font-semibold">{q.manufacturer?.rating?.toFixed(1) ?? '—'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm font-bold" style={{ color:'#0B1D3A' }}>
                        ₹{q.amount?.toLocaleString()}
                      </span>
                    </td>
                    <td className="text-sm">{q.deliveryDays ? `${q.deliveryDays} days` : '—'}</td>
                    <td className="text-sm">{q.validUntil ? new Date(q.validUntil).toLocaleDateString('en-IN') : '—'}</td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td className="text-xs" style={{ color:'#9AA3B5' }}>
                      {new Date(q.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
