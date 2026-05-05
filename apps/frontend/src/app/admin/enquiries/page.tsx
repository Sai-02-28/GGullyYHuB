'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Eye, Calendar, MessageSquare } from 'lucide-react';
import { useEnquiries, useEnquiryStatusCounts, useAllCategories } from '@/hooks/useApi';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string,string> = { NEW:'badge-new',MATCHED:'badge-matched',IN_PROGRESS:'badge-inprogress',CLOSED:'badge-closed' };
const LBLS: Record<string,string> = { NEW:'New',MATCHED:'Matched',IN_PROGRESS:'In Progress',CLOSED:'Closed' };

export default function EnquiriesPage() {
  const [search, setSearch] = useState('');
  const [dSearch, setDSearch] = useState('');
  const [status, setStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const { data: counts } = useEnquiryStatusCounts();
  const { data: cats } = useAllCategories();
  const { data, isLoading } = useEnquiries({ search: dSearch||undefined, status: status||undefined, categoryId: categoryId||undefined });
  const enqs = data?.data ?? [];
  const handleSearch = (v: string) => { setSearch(v); clearTimeout((window as any).__est); (window as any).__est = setTimeout(() => setDSearch(v), 350); };

  const cards = [
    { label:'Total', value: counts?.total??0, key:'', color:'#0B1D3A', bg:'#E8EDF4', urgent: false },
    { label:'New', value: counts?.new??0, key:'NEW', color:'#2563EB', bg:'#EFF6FF', urgent: false },
    { label:'Matched', value: counts?.matched??0, key:'MATCHED', color:'#7C3AED', bg:'#F5F3FF', urgent: false },
    { label:'In Progress', value: counts?.inProgress??0, key:'IN_PROGRESS', color:'#C2410C', bg:'#FFF7ED', urgent: true },
    { label:'Closed', value: counts?.closed??0, key:'CLOSED', color:'#5A6680', bg:'#EEF1F6', urgent: false },
  ];

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold" style={{ color:'#0B1D3A' }}>Enquiries</h1><p className="text-sm mt-1" style={{ color:'#9AA3B5' }}>Manage buyer enquiries and lead distribution</p></div>

      <div className="grid grid-cols-5 gap-3">
        {cards.map(s => (
          <div key={s.label} className="admin-stat cursor-pointer relative overflow-hidden"
            style={{ border: s.urgent && s.value > 0 ? `1.5px solid ${s.color}50` : undefined }}
            onClick={() => setStatus(s.key)}>
            {s.urgent && s.value > 0 && <div className="absolute top-0 left-0 right-0 h-0.5 animate-pulse" style={{ background: s.color }} />}
            <p className="text-xs font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5" style={{ color:'#9AA3B5' }}>
              {s.label}
              {s.urgent && s.value > 0 && <span className="relative flex w-2 h-2"><span className="animate-ping absolute w-2 h-2 rounded-full opacity-75" style={{ background: s.color }} /><span className="w-2 h-2 rounded-full" style={{ background: s.color }} /></span>}
            </p>
            <p className="text-2xl font-bold" style={{ color: s.urgent && s.value > 0 ? s.color : s.color }}>{s.value}</p>
            {s.urgent && s.value > 0 && <p className="text-xs font-semibold mt-0.5 animate-pulse" style={{ color: s.color }}>Action needed</p>}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color:'#9AA3B5' }} /><input value={search} onChange={e => handleSearch(e.target.value)} placeholder="Search enquiries..." className="inp pl-11" /></div>
        <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="inp w-44"><option value="">All Categories</option>{(cats??[]).map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={status} onChange={e => setStatus(e.target.value)} className="inp w-40"><option value="">All Status</option><option value="NEW">New</option><option value="MATCHED">Matched</option><option value="IN_PROGRESS">In Progress</option><option value="CLOSED">Closed</option></select>
      </div>

      <div className="bg-white rounded-xl overflow-hidden" style={{ border:'1px solid #EEF1F6', boxShadow:'0 1px 4px rgba(11,29,58,.06)' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr>{['ID','Requirement','Buyer','Category','Qty','Matched','Date','Status','Action'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {isLoading ? Array(5).fill(0).map((_,i) => (<tr key={i}>{Array(9).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-20" /></td>)}</tr>))
              : enqs.length===0 ? (<tr><td colSpan={9} className="text-center py-12" style={{ color:'#9AA3B5' }}><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />No enquiries found</td></tr>)
              : enqs.map((e:any) => (
                <tr key={e.id} style={{ background: e.status==='IN_PROGRESS' ? '#FFFBF5' : undefined }}>
                  <td className="font-mono text-xs font-bold" style={{ color:'#F5A623' }}>{e.enquiryNumber}</td>
                  <td><p className="text-sm font-bold max-w-[150px] truncate" style={{ color:'#0B1D3A' }}>{e.requirement}</p><p className="text-xs truncate" style={{ color:'#9AA3B5' }}>{e.buyer?.company??e.buyerCompany??''}</p></td>
                  <td className="text-sm">{e.buyer?.user?.name??e.buyerName??'Guest'}</td>
                  <td>{e.category && <span className="tag">{e.category.name}</span>}</td>
                  <td className="text-sm">{e.quantity}</td>
                  <td className="text-sm" style={{ color:'#5A6680' }}>{e.matchedManufacturers?.length??0} mfg</td>
                  <td><div className="flex items-center gap-1.5 text-xs" style={{ color:'#9AA3B5' }}><Calendar className="w-3 h-3" />{safeFormat(e.createdAt, 'MMM d, yy')}</div></td>
                  <td>
                    <span className={`badge ${BDG[e.status]||'badge-new'} flex items-center gap-1`}>
                      {e.status==='IN_PROGRESS' && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background:'#C2410C' }} />}
                      {LBLS[e.status]??e.status}
                    </span>
                  </td>
                  <td><Link href={`/admin/enquiries/${e.id}`}><button className="btn btn-ghost btn-sm flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" />View</button></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
