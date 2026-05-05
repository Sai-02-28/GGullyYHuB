'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import { Ticket, ChevronDown, Search, MessageSquare, Send } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const STATUS_CFG: Record<string,{label:string;cls:string}> = {
  OPEN:        { label:'Open',        cls:'badge-new' },
  IN_PROGRESS: { label:'In Progress', cls:'badge-matched' },
  RESOLVED:    { label:'Resolved',    cls:'badge-approved' },
  CLOSED:      { label:'Closed',      cls:'badge-closed' },
};
const PRIORITY_CFG: Record<string,{label:string;cls:string}> = {
  LOW:    { label:'Low',    cls:'badge-closed' },
  MEDIUM: { label:'Medium', cls:'badge-matched' },
  HIGH:   { label:'High',   cls:'badge-new' },
  URGENT: { label:'Urgent', cls:'badge-rejected' },
};

export default function AdminTicketsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [reply, setReply] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tickets', statusFilter],
    queryFn: () => ticketsApi.getAll({ status: statusFilter || undefined, limit: 100 }),
    retry: 1,
  });

  const addReply = useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      ticketsApi.addResponse(id, message, true),
    onSuccess: () => {
      setReply('');
      qc.invalidateQueries({ queryKey: ['admin-tickets'] });
      // Refresh selected ticket
      if (selected) {
        ticketsApi.getOne(selected.id).then(setSelected).catch(() => {});
      }
      toast('Reply sent', 'success');
    },
    onError: () => toast('Failed to send reply', 'error'),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      ticketsApi.updateStatus(id, status),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['admin-tickets'] });
      setSelected((prev: any) => prev?.id === updated?.id ? updated : prev);
      toast('Status updated', 'success');
    },
    onError: () => toast('Failed to update status', 'error'),
  });

  const tickets: any[] = Array.isArray(data) ? data : (data?.data ?? []);
  const filtered = tickets.filter(t => {
    const s = search.toLowerCase();
    return !search || t.subject?.toLowerCase().includes(s) ||
           t.user?.name?.toLowerCase().includes(s) ||
           t.ticketNumber?.includes(s);
  });

  return (
    <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 1.2fr' : '1fr', gap:20 }}>
      {/* Left: Ticket list */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color:'#0B1D3A' }}>Support Tickets</h1>
          <p className="text-sm mt-1" style={{ color:'#9AA3B5' }}>Manage and respond to user support requests</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label:'Open',        value: tickets.filter(t=>t.status==='OPEN').length,        color:'#3B82F6' },
            { label:'In Progress', value: tickets.filter(t=>t.status==='IN_PROGRESS').length,  color:'#F59E0B' },
            { label:'Resolved',    value: tickets.filter(t=>t.status==='RESOLVED').length,     color:'#10B981' },
            { label:'Urgent',      value: tickets.filter(t=>t.priority==='URGENT').length,     color:'#EF4444' },
          ].map(s => (
            <div key={s.label} className="admin-stat" style={{ padding:'10px 12px' }}>
              <p className="text-xl font-black" style={{ color:s.color }}>{s.value}</p>
              <p className="text-xs" style={{ color:'#9AA3B5' }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color:'#9AA3B5' }}/>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search tickets..." className="inp inp-icon"/>
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="inp" style={{ width:'auto' }}>
            <option value="">All Statuses</option>
            {Object.entries(STATUS_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>

        {/* Ticket rows */}
        <div className="bg-white rounded-xl overflow-hidden" style={{ border:'1px solid #EEF1F6' }}>
          {isLoading ? (
            Array(4).fill(0).map((_,i) => (
              <div key={i} className="p-4" style={{ borderBottom:'1px solid #F8F9FC' }}>
                <div className="shim h-4 w-48 mb-2"/><div className="shim h-3 w-32"/>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="text-center py-12" style={{ color:'#9AA3B5' }}>
              <Ticket className="w-8 h-8 mx-auto mb-2 opacity-30"/>
              No tickets found
            </div>
          ) : filtered.map((t: any) => {
            const st = STATUS_CFG[t.status] ?? STATUS_CFG.OPEN;
            const pr = PRIORITY_CFG[t.priority] ?? PRIORITY_CFG.MEDIUM;
            const isActive = selected?.id === t.id;
            return (
              <div key={t.id} onClick={() => setSelected(t)}
                style={{ padding:'12px 16px', borderBottom:'1px solid #F8F9FC', cursor:'pointer',
                  background: isActive ? '#FFF9EE' : 'transparent', borderLeft: isActive ? '3px solid #F5A623' : '3px solid transparent' }}>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <p className="text-sm font-bold truncate" style={{ color:'#0B1D3A' }}>{t.subject}</p>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <span className={`badge ${pr.cls}`} style={{ fontSize:10, padding:'2px 6px' }}>{pr.label}</span>
                    <span className={`badge ${st.cls}`} style={{ fontSize:10, padding:'2px 6px' }}>{st.label}</span>
                  </div>
                </div>
                <div className="flex gap-3 text-xs" style={{ color:'#9AA3B5' }}>
                  <span>#{t.ticketNumber}</span>
                  <span>{t.user?.name}</span>
                  <span>{t.category}</span>
                  <span>{new Date(t.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                {t.responses?.length > 0 && (
                  <div className="flex items-center gap-1 mt-1 text-xs" style={{ color:'#9AA3B5' }}>
                    <MessageSquare className="w-3 h-3"/> {t.responses.length} replies
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Ticket detail */}
      {selected && (
        <div className="bg-white rounded-xl overflow-hidden" style={{ border:'1px solid #EEF1F6', alignSelf:'start', position:'sticky', top:24 }}>
          {/* Header */}
          <div style={{ padding:'16px 20px', borderBottom:'1px solid #EEF1F6', background:'#F8F9FC' }}>
            <div className="flex justify-between items-start gap-2 mb-2">
              <h2 className="text-base font-bold" style={{ color:'#0B1D3A' }}>{selected.subject}</h2>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', cursor:'pointer', color:'#9AA3B5', padding:0, fontSize:18, lineHeight:1 }}>×</button>
            </div>
            <div className="flex gap-2 mb-3">
              <span className={`badge ${PRIORITY_CFG[selected.priority]?.cls ?? 'badge-matched'}`}>{selected.priority}</span>
              <select value={selected.status} onChange={e => updateStatus.mutate({ id:selected.id, status:e.target.value })}
                className="inp inp-sm" style={{ width:'auto', fontSize:12, padding:'3px 8px' }}>
                {Object.entries(STATUS_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div className="text-xs" style={{ color:'#9AA3B5' }}>
              #{selected.ticketNumber} · {selected.user?.name} · {selected.category} · {new Date(selected.createdAt).toLocaleDateString('en-IN')}
            </div>
          </div>

          {/* Thread */}
          <div style={{ maxHeight:380, overflowY:'auto', padding:'16px 20px' }}>
            {/* Original message */}
            <div style={{ marginBottom:12 }}>
              <div className="flex items-center gap-2 mb-1">
                <div style={{ width:24, height:24, borderRadius:'50%', background:'#EFF6FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#3B82F6' }}>
                  {selected.user?.name?.[0] ?? 'U'}
                </div>
                <span className="text-xs font-semibold" style={{ color:'#0B1D3A' }}>{selected.user?.name}</span>
                <span className="text-xs" style={{ color:'#9AA3B5' }}>
                  {new Date(selected.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
                </span>
              </div>
              <div style={{ background:'#F8F9FC', borderRadius:'0 10px 10px 10px', padding:'10px 12px', fontSize:13, color:'#5A6680', lineHeight:1.6 }}>
                {selected.description}
              </div>
            </div>

            {/* Replies */}
            {(selected.responses || []).map((r: any) => (
              <div key={r.id} style={{ marginBottom:10 }}>
                <div className="flex items-center gap-2 mb-1">
                  <div style={{ width:24, height:24, borderRadius:'50%', background: r.isAdmin ? '#FFF4DC' : '#EFF6FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color: r.isAdmin ? '#F5A623' : '#3B82F6' }}>
                    {r.isAdmin ? 'A' : (selected.user?.name?.[0] ?? 'U')}
                  </div>
                  <span className="text-xs font-semibold" style={{ color:'#0B1D3A' }}>
                    {r.isAdmin ? '🛡️ Admin' : selected.user?.name}
                  </span>
                  <span className="text-xs" style={{ color:'#9AA3B5' }}>
                    {new Date(r.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
                  </span>
                </div>
                <div style={{ background: r.isAdmin ? '#FFF9EE' : '#F8F9FC', border: r.isAdmin ? '1px solid #F5A62333' : 'none', borderRadius:'0 10px 10px 10px', padding:'10px 12px', fontSize:13, color:'#5A6680', lineHeight:1.6, marginLeft:32 }}>
                  {r.message}
                </div>
              </div>
            ))}
          </div>

          {/* Reply box */}
          <div style={{ padding:'12px 16px', borderTop:'1px solid #EEF1F6' }}>
            <textarea value={reply} onChange={e => setReply(e.target.value)}
              placeholder="Type your admin response..."
              className="inp inp-area" rows={3} style={{ marginBottom:8, resize:'none' }}/>
            <button onClick={() => reply.trim() && addReply.mutate({ id:selected.id, message:reply })}
              disabled={!reply.trim() || addReply.isPending}
              className="btn btn-primary w-full" style={{ fontSize:13 }}>
              <Send className="w-4 h-4"/>
              {addReply.isPending ? 'Sending...' : 'Send Admin Reply'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
