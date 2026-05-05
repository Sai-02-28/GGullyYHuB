'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Truck, CheckCircle2, XCircle, Search, Star } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

export default function AdminLogisticsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-logistics'],
    queryFn: () => adminApi.getLogistics(),
  });

  const approve = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      adminApi.approveLogistics(id, approved),
    onSuccess: (_, { approved }) => {
      toast(`Provider ${approved ? 'approved' : 'rejected'} successfully`, 'success');
      qc.invalidateQueries({ queryKey: ['admin-logistics'] });
    },
    onError: () => toast('Action failed', 'error'),
  });

  const providers: any[] = (data as any)?.data ?? [];
  const filtered = providers.filter(p =>
    !search || p.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    PENDING:  { label: 'Pending',  cls: 'badge-new' },
    APPROVED: { label: 'Approved', cls: 'badge-approved' },
    REJECTED: { label: 'Rejected', cls: 'badge-rejected' },
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Logistics Providers</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Approve and manage transport providers on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Providers', value: providers.length, color: '#0B1D3A' },
          { label: 'Pending Approval', value: providers.filter(p => p.status === 'PENDING').length, color: '#F5A623' },
          { label: 'Active', value: providers.filter(p => p.status === 'APPROVED').length, color: '#10B981' },
        ].map(s => (
          <div key={s.label} className="admin-stat">
            <p className="text-xs font-semibold uppercase" style={{ color: '#9AA3B5' }}>{s.label}</p>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..." className="inp pl-11" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                {['Company', 'Contact', 'Location', 'Vehicle Types', 'Rating', 'Status', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>{Array(7).fill(0).map((_, j) => <td key={j}><div className="shim h-4 w-20" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                    <Truck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No logistics providers found
                  </td>
                </tr>
              ) : filtered.map((p: any) => {
                const st = STATUS_MAP[p.status] ?? STATUS_MAP.PENDING;
                return (
                  <tr key={p.id}>
                    <td>
                      <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{p.companyName}</p>
                      <p className="text-xs" style={{ color: '#9AA3B5' }}>{p.email}</p>
                    </td>
                    <td>
                      <p className="text-sm">{p.contactPerson}</p>
                      <p className="text-xs" style={{ color: '#9AA3B5' }}>{p.phone}</p>
                    </td>
                    <td className="text-sm">{p.location}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {(p.vehicleTypes || []).slice(0, 2).map((v: string) => (
                          <span key={v} className="tag">{v}</span>
                        ))}
                        {(p.vehicleTypes || []).length > 2 && (
                          <span className="tag">+{p.vehicleTypes.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3" style={{ color: '#F5A623', fill: '#F5A623' }} />
                        <span className="text-sm font-semibold">{p.rating?.toFixed(1) || '—'}</span>
                      </div>
                    </td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      <div className="flex gap-1.5">
                        {p.status !== 'APPROVED' && (
                          <button onClick={() => approve.mutate({ id: p.id, approved: true })}
                            className="btn btn-sm" style={{ background: '#ECFDF5', color: '#15803D', border: '1px solid #BBF7D0', fontSize: '11px', padding: '4px 8px' }}>
                            <CheckCircle2 className="w-3 h-3" /> Approve
                          </button>
                        )}
                        {p.status !== 'REJECTED' && (
                          <button onClick={() => approve.mutate({ id: p.id, approved: false })}
                            className="btn btn-sm" style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', fontSize: '11px', padding: '4px 8px' }}>
                            <XCircle className="w-3 h-3" /> Reject
                          </button>
                        )}
                      </div>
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
