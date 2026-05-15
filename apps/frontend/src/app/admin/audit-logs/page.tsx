'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from '@/lib/api';
import { Shield, Search, Filter, Eye } from 'lucide-react';

const ACTION_CFG: Record<string, { cls: string; label: string }> = {
  CREATE:  { cls: 'badge-approved', label: 'CREATE'  },
  UPDATE:  { cls: 'badge-matched',  label: 'UPDATE'  },
  DELETE:  { cls: 'badge-rejected', label: 'DELETE'  },
  APPROVE: { cls: 'badge-approved', label: 'APPROVE' },
  REJECT:  { cls: 'badge-rejected', label: 'REJECT'  },
  LOGIN:   { cls: 'badge-new',      label: 'LOGIN'   },
  LOGOUT:  { cls: 'badge-closed',   label: 'LOGOUT'  },
  VIEW:    { cls: 'badge-closed',   label: 'VIEW'    },
};

const ENTITIES = ['Manufacturer','Enquiry','Quote','Ticket','User','Shipment','Category','Capability','LogisticsProvider'];

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['audit-logs', page, entity, action],
    queryFn: () => auditLogsApi.getAll({ page, limit: 25, entity: entity || undefined, action: action || undefined }),
    retry: 1,
  });

  const logs: any[] = data?.data ?? [];
  const total: number = data?.total ?? 0;
  const totalPages = Math.ceil(total / 25);

  const filtered = logs.filter(l => {
    if (!search) return true;
    const s = search.toLowerCase();
    return l.user?.name?.toLowerCase().includes(s) ||
           l.user?.email?.toLowerCase().includes(s) ||
           l.entity?.toLowerCase().includes(s) ||
           l.notes?.toLowerCase().includes(s);
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color:'#0B1D3A' }}>Audit Logs</h1>
        <p className="text-sm mt-1" style={{ color:'#9AA3B5' }}>Complete history of all platform actions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label:'Total Actions',  value: total, color:'#0B1D3A' },
          { label:'This Page',      value: logs.length, color:'#3B82F6' },
          { label:'Approvals',      value: logs.filter(l => l.action==='APPROVE').length, color:'#10B981' },
          { label:'Deletions',      value: logs.filter(l => l.action==='DELETE').length,  color:'#EF4444' },
        ].map(s => (
          <div key={s.label} className="admin-stat">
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
            placeholder="Search user or entity..." className="inp inp-icon" style={{ minWidth:220 }}/>
        </div>
        <select value={entity} onChange={e => setEntity(e.target.value)} className="inp" style={{ width:'auto' }}>
          <option value="">All Entities</option>
          {ENTITIES.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
        <select value={action} onChange={e => setAction(e.target.value)} className="inp" style={{ width:'auto' }}>
          <option value="">All Actions</option>
          {Object.keys(ACTION_CFG).map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <button onClick={() => { setPage(1); setEntity(''); setAction(''); setSearch(''); }}
          className="btn btn-ghost btn-sm">
          Clear Filters
        </button>
      </div>

      {error && (
        <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius: 0, padding:'12px 16px', fontSize:13, color:'#DC2626' }}>
          Failed to load audit logs. Make sure you are logged in as Admin.
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-none overflow-hidden" style={{ border:'1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                {['Time','User','Role','Action','Entity','Entity ID','Notes'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(6).fill(0).map((_,i) => (
                  <tr key={i}>{Array(7).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-16"/></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12" style={{ color:'#9AA3B5' }}>
                    <Shield className="w-8 h-8 mx-auto mb-2 opacity-30"/>
                    No audit logs found
                  </td>
                </tr>
              ) : filtered.map((log: any) => {
                const ac = ACTION_CFG[log.action] ?? { cls:'badge-new', label:log.action };
                return (
                  <tr key={log.id}>
                    <td style={{ whiteSpace:'nowrap' }}>
                      <p className="text-xs font-semibold" style={{ color:'#0B1D3A' }}>
                        {new Date(log.createdAt).toLocaleDateString('en-IN')}
                      </p>
                      <p className="text-xs" style={{ color:'#9AA3B5' }}>
                        {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}
                      </p>
                    </td>
                    <td>
                      <p className="text-sm font-semibold" style={{ color:'#0B1D3A' }}>{log.user?.name ?? '—'}</p>
                      <p className="text-xs" style={{ color:'#9AA3B5' }}>{log.user?.email}</p>
                    </td>
                    <td>
                      <span className="tag">{log.user?.role ?? '—'}</span>
                    </td>
                    <td><span className={`badge ${ac.cls}`}>{ac.label}</span></td>
                    <td className="text-sm font-medium" style={{ color:'#0B1D3A' }}>{log.entity}</td>
                    <td>
                      <code className="text-xs px-1.5 py-0.5 rounded" style={{ background:'#F8F9FC', color:'#5A6680' }}>
                        {log.entityId?.slice(0, 12) ?? '—'}
                      </code>
                    </td>
                    <td className="text-xs max-w-[160px] truncate" style={{ color:'#9AA3B5' }}>
                      {log.notes ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop:'1px solid #EEF1F6' }}>
            <p className="text-xs" style={{ color:'#9AA3B5' }}>
              Page {page} of {totalPages} · {total} total records
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn btn-ghost btn-sm">← Prev</button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn btn-ghost btn-sm">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
