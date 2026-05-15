'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminUsersApi } from '@/lib/api';
import { Users, Search, ShieldCheck, ShieldOff, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/Toast';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const ROLE_BDG: Record<string,string> = { ADMIN: 'badge-matched', MANUFACTURER: 'badge-new', BUYER: 'badge-approved', LOGISTICS: 'badge-inprogress' };

export default function AdminUsersPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [dSearch, setDSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', dSearch, roleFilter],
    queryFn: () => adminUsersApi.getAll({ search: dSearch || undefined, role: roleFilter || undefined }),
  });
  const users: any[] = data?.data ?? data ?? [];

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminUsersApi.toggleActive(id, isActive),
    onSuccess: (_, { isActive }) => {
      toast(`User ${isActive ? 'activated' : 'deactivated'}`, 'success');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: () => toast('Action failed', 'error'),
  });

  const changeRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      adminUsersApi.updateRole(id, role),
    onSuccess: () => {
      toast('Role updated', 'success');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: () => toast('Failed to update role', 'error'),
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__us);
    (window as any).__us = setTimeout(() => setDSearch(v), 350);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>User Management</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage all platform users, roles, and access</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Users',    value: users.length,                                    color: '#0B1D3A' },
          { label: 'Manufacturers',  value: users.filter(u => u.role === 'MANUFACTURER').length, color: '#2563EB' },
          { label: 'Buyers',         value: users.filter(u => u.role === 'BUYER').length,    color: '#7C3AED' },
          { label: 'Logistics',      value: users.filter(u => u.role === 'LOGISTICS').length, color: '#00BCD4' },
        ].map(s => (
          <div key={s.label} className="admin-stat">
            <p className="text-xs font-semibold uppercase" style={{ color: '#9AA3B5' }}>{s.label}</p>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
          <input value={search} onChange={e => handleSearch(e.target.value)} placeholder="Search by name or email..." className="inp pl-11" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="inp w-36">
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="MANUFACTURER">Manufacturer</option>
          <option value="BUYER">Buyer</option>
          <option value="LOGISTICS">Logistics</option>
        </select>
      </div>

      <div className="bg-white rounded-none overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr>{['User', 'Email', 'Phone', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {isLoading ? Array(5).fill(0).map((_,i) => (
                <tr key={i}>{Array(7).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-24" /></td>)}</tr>
              )) : users.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />No users found
                </td></tr>
              ) : users.map((u: any) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-none flex items-center justify-center font-black text-white text-[11px] flex-shrink-0"
                        style={{ background: '#F5A623', border: '1px solid #EEF1F6' }}>
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{u.name}</span>
                    </div>
                  </td>
                  <td className="text-sm" style={{ color: '#5A6680' }}>{u.email}</td>
                  <td className="text-sm" style={{ color: '#9AA3B5' }}>{u.phone || '—'}</td>
                  <td>
                      <select
                        value={u.role}
                        onChange={e => changeRole.mutate({ id: u.id, role: e.target.value })}
                        className="text-[10px] font-black uppercase tracking-widest px-2 py-1.5 border border-[#EEF1F6] bg-[#F8F9FC] cursor-pointer focus:outline-none focus:border-[#F5A623] transition-all"
                        style={{ color: '#0B1D3A' }}
                      >
                      {['BUYER', 'MANUFACTURER', 'LOGISTICS', 'ADMIN'].map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${u.isActive !== false ? 'badge-approved' : 'badge-rejected'}`}>
                      {u.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>{safeFormat(u.createdAt, 'MMM d, yyyy')}</td>
                  <td>
                    <button
                      onClick={() => toggleActive.mutate({ id: u.id, isActive: u.isActive === false })}
                      className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-none transition-all"
                      style={{
                        background: u.isActive !== false ? '#FEF2F2' : '#ECFDF5',
                        color: u.isActive !== false ? '#DC2626' : '#059669',
                        border: `1px solid ${u.isActive !== false ? '#FECACA' : '#A7F3D0'}`,
                      }}
                    >
                      {u.isActive !== false
                        ? <><ShieldOff className="w-3 h-3" /> Deactivate</>
                        : <><ShieldCheck className="w-3 h-3" /> Activate</>
                      }
                    </button>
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
