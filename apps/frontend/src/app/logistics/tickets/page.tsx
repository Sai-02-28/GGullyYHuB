'use client';
import { useState } from 'react';
import { useTickets, useCreateTicket, useTicket, useRespondToTicket } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { Plus, MessageSquare, Clock, ArrowLeft, Send, Truck } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string,any> = { OPEN: 'badge-new', IN_PROGRESS: 'badge-inprogress', RESOLVED: 'badge-approved', CLOSED: 'badge-closed' };
const CATS = ['Freight Inquiry', 'Payment & Payouts', 'Route Matching', 'Technical Issues', 'Accident/Delay Report', 'Disputes', 'Other'];

function TicketDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: ticket, isLoading } = useTicket(id);
  const respond = useRespondToTicket(id);
  const { toast } = useToast();
  const [message, setMessage] = useState('');

  const handleRespond = async () => {
    if (!message.trim()) return;
    try { await respond.mutateAsync(message); setMessage(''); toast('Reply sent!', 'success'); }
    catch { toast('Failed to send reply', 'error'); }
  };

  if (isLoading) return <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse"><div className="h-40 bg-gray-50 rounded" /></div>;

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-cyan-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Tickets
      </button>
      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-black font-mono text-cyan-600 px-2 py-0.5 bg-cyan-50 rounded">{ticket?.ticketNumber}</span>
              <span className={`badge ${BDG[ticket?.status] || 'badge-new'}`}>{ticket?.status?.replace('_', ' ')}</span>
            </div>
            <h2 className="text-2xl font-black" style={{ color: '#0B1D3A' }}>{ticket?.subject}</h2>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Category: {ticket?.category} · Priority: {ticket?.priority}</p>
          </div>
        </div>
        
        <div className="p-5 rounded-2xl mb-8 bg-gray-50 border border-dotted border-gray-200">
          <p className="text-sm leading-relaxed text-gray-600">{ticket?.description}</p>
        </div>

        {/* Responses */}
        <div className="space-y-4 mb-8">
          {(ticket?.responses ?? []).map((r: any) => (
            <div key={r.id} className={`flex ${r.isAdmin ? 'justify-start' : 'justify-end'}`}>
              <div className="max-w-xl text-left">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1 mx-1 text-gray-400" 
                   style={{ textAlign: r.isAdmin ? 'left' : 'right' }}>
                  {r.isAdmin ? '🛡️ Logistics Support' : '🚛 Partner'} · {safeFormat(r.createdAt, 'MMM d, h:mm a')}
                </p>
                <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${r.isAdmin ? 'bg-cyan-50 text-[#075985] rounded-tl-none' : 'bg-[#0B1D3A] text-white rounded-tr-none'}`}>
                  {r.message}
                </div>
              </div>
            </div>
          ))}
        </div>

        {ticket?.status !== 'CLOSED' && (
          <div className="flex gap-3 pt-6 border-t border-gray-100">
            <input value={message} onChange={e => setMessage(e.target.value)} className="inp flex-1" 
              placeholder="Type your message to support..." onKeyDown={e => e.key === 'Enter' && handleRespond()} />
            <button onClick={handleRespond} disabled={!message.trim() || respond.isPending} 
              className="btn flex items-center justify-center gap-2 px-8" style={{ background: '#0B1D3A', color: 'white' }}>
              Send <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LogisticsTicketsPage() {
  const { data: ticketsRes, isLoading } = useTickets()
  const tickets: any[] = ticketsRes?.data ?? ticketsRes ?? [];
  const createTicket = useCreateTicket();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: '', description: '', category: '', priority: 'LOW' });

  if (selectedId) return <TicketDetail id={selectedId} onBack={() => setSelectedId(null)} />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject || !form.description || !form.category) { toast('Please fill all required fields', 'warning'); return; }
    try {
      await createTicket.mutateAsync(form);
      toast('✅ Ticket created! Our logistics desk will respond ASAP.', 'success');
      setShowForm(false); setForm({ subject: '', description: '', category: '', priority: 'LOW' });
    } catch { toast('Failed to create ticket', 'error'); }
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black" style={{ color: '#0B1D3A' }}>Support & Escalations</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Submit tickets for freight issues, payment delays or route support.</p>
          </div>
          <button onClick={() => setShowForm(v => !v)} className="btn btn-primary" style={{ background: '#0B1D3A', color: 'white', border: 'none' }}>
            <Plus className="w-4 h-4" /> Raise Logi-Ticket
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl p-8 border border-cyan-100 shadow-xl shadow-cyan-500/5">
            <h2 className="text-xl font-bold mb-6" style={{ color: '#0B1D3A' }}>New Support Request</h2>
            <form onSubmit={handleCreate} className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2"><label className="lbl lbl-req">Subject</label><input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="inp" required placeholder="Nature of the issue" /></div>
                <div><label className="lbl lbl-req">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="inp" required>
                    <option value="">Select category</option>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="lbl">Priority</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="inp">
                    {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="col-span-2"><label className="lbl lbl-req">Incident/Query Details</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={4} required placeholder="Provide order IDs, dates, and full context..." />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={createTicket.isPending} className="btn py-2.5 px-6 rounded-xl font-bold transition-all text-white" style={{ background: '#0B1D3A' }}>
                  {createTicket.isPending ? 'Submitting...' : 'Initiate Ticket'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {isLoading ? Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse" />)
          : (tickets as any[]).length === 0 ? (
            <div className="bg-white rounded-2xl p-20 text-center border border-dashed border-gray-200">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="text-gray-500 font-bold text-lg">No active tickets.</p>
              <p className="text-sm text-gray-400 mt-1">Platform support is available 24/7 for tracked shipments.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {(tickets as any[]).map((t: any) => (
                <div key={t.id} onClick={() => setSelectedId(t.id)}
                  className="bg-white rounded-2xl p-6 cursor-pointer border border-gray-100 shadow-sm hover:border-cyan-200 hover:shadow-lg transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform">
                     <Truck className="w-24 h-24" />
                  </div>
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] font-black font-mono text-cyan-600 px-2 py-0.5 bg-cyan-50 rounded">{t.ticketNumber}</span>
                        <span className={`badge ${BDG[t.status] || 'badge-new'}`}>{t.status?.replace('_', ' ')}</span>
                        <span className="tag text-[10px] bg-gray-50 uppercase font-black" style={{ color: '#0B1D3A' }}>{t.category}</span>
                      </div>
                      <h3 className="font-black text-[#0B1D3A] text-lg group-hover:text-cyan-700 transition-colors">{t.subject}</h3>
                      <div className="flex items-center gap-4 mt-3">
                         <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                            <Clock className="w-3.5 h-3.5" /> {safeFormat(t.createdAt, 'MMM d, yyyy')}
                         </div>
                         <div className="w-1 h-1 rounded-full bg-gray-200" />
                         <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Prio: {t.priority}</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity">TRACK TICKET →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
  );
}
