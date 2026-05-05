'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Eye, Factory, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useManufacturers, useManufacturerStatusCounts } from '@/hooks/useApi';

const BDG: Record<string,string> = { PENDING:'badge-pending',APPROVED:'badge-approved',REJECTED:'badge-rejected' };
const LBLS: Record<string,string> = { PENDING:'Pending',APPROVED:'Approved',REJECTED:'Rejected' };

export default function ManufacturersPage() {
  const [search, setSearch] = useState('');
  const [dSearch, setDSearch] = useState('');
  const [tab, setTab] = useState('');

  const { data: counts } = useManufacturerStatusCounts();
  const { data, isLoading } = useManufacturers({ search: dSearch||undefined, status: tab||undefined });
  const mfgs = data?.data ?? [];

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__st);
    (window as any).__st = setTimeout(() => setDSearch(v), 350);
  };

  const tabs = [
    { key:'', label:'All', count: counts?.total??0, icon: Factory },
    { key:'PENDING', label:'Pending Approval', count: counts?.pending??0, icon: Clock },
    { key:'APPROVED', label:'Approved', count: counts?.approved??0, icon: CheckCircle2 },
    { key:'REJECTED', label:'Rejected', count: counts?.rejected??0, icon: XCircle },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Manufacturers</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage manufacturer registrations and approvals</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#9AA3B5' }} />
        <input value={search} onChange={e => handleSearch(e.target.value)}
          placeholder="Search by company, contact person, location..."
          className="inp pl-11 w-full" />
      </div>

      {/* Table card */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.06)' }}>
        {/* Tabs */}
        <div className="flex gap-1 px-4 pt-4" style={{ borderBottom: '1px solid #EEF1F6' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="flex items-center gap-1.5 px-3 pb-3 text-sm font-semibold transition-all relative"
              style={{ color: tab === t.key ? '#0B1D3A' : '#9AA3B5' }}>
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
              <span className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: tab === t.key ? '#F5A623' : '#EEF1F6', color: tab === t.key ? '#0B1D3A' : '#9AA3B5' }}>
                {t.count}
              </span>
              {tab === t.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t" style={{ background: '#F5A623' }} />}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>{['Company Name','Contact Person','Email','Location','Categories','Status','Actions'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {isLoading ? Array(6).fill(0).map((_,i) => (
                <tr key={i}>{Array(7).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-24" /></td>)}</tr>
              )) : mfgs.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                  <Factory className="w-8 h-8 mx-auto mb-2 opacity-30" />No manufacturers found
                </td></tr>
              ) : mfgs.map((m: any) => (
                <tr key={m.id}>
                  <td><span className="font-bold" style={{ color: '#0B1D3A' }}>{m.companyName}</span></td>
                  <td className="text-sm" style={{ color: '#5A6680' }}>{m.contactPerson}</td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>{m.email}</td>
                  <td className="text-sm">{m.location}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {m.categories?.slice(0,2).map((mc:any) => <span key={mc.category?.id} className="tag">{mc.category?.industry?.name}</span>)}
                      {(m.categories?.length??0)>2 && <span className="tag">+{m.categories.length-2}</span>}
                    </div>
                  </td>
                  <td><span className={`badge ${BDG[m.status]||'badge-new'}`}>{LBLS[m.status]??m.status}</span></td>
                  <td>
                    <Link href={`/admin/manufacturers/${m.id}`}>
                      <button className="btn btn-ghost btn-sm flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />View
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
