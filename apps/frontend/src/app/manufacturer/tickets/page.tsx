'use client';
import { useState } from 'react';
import { useTickets, useCreateTicket, useTicket, useRespondToTicket } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { Plus, MessageSquare, Clock, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string,any> = { OPEN: 'badge-new', IN_PROGRESS: 'badge-inprogress', RESOLVED: 'badge-approved', CLOSED: 'badge-closed' };
const CATS = ['Technical Support', 'Billing/Payouts', 'RFQ Matching Issue', 'Profile Verification', 'Buyer Dispute', 'Platform Suggestion', 'Other'];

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

  if (isLoading) return <div className="bg-white rounded-none p-6 border border-gray-100 shadow-sm animate-pulse"><div className="h-40 bg-gray-50 rounded" /></div>;

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-orange-500 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Support Tickets
      </button>
      <div className="bg-white rounded-none p-8 border border-gray-100 shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-black font-mono text-orange-500">{ticket?.ticketNumber}</span>
              <span className={`badge ${BDG[ticket?.status] || 'badge-new'}`}>{ticket?.status?.replace('_', ' ')}</span>
            </div>
            <h2 className="text-2xl font-black" style={{ color: '#0B1D3A' }}>{ticket?.subject}</h2>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Category: {ticket?.category} · Priority: {ticket?.priority}</p>
          </div>
        </div>
        
        <div className="p-5 rounded-none mb-8 bg-gray-50 border border-dashed border-gray-200">
          <p className="text-sm leading-relaxed text-gray-600">{ticket?.description}</p>
        </div>

        {/* Responses */}
        <div className="space-y-4 mb-8">
          {(ticket?.responses ?? []).map((r: any) => (
            <div key={r.id} className={`flex ${r.isAdmin ? 'justify-start' : 'justify-end'}`}>
              <div className="max-w-xl">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1 mx-1" style={{ color: '#9AA3B5', textAlign: r.isAdmin ? 'left' : 'right' }}>
                  {r.isAdmin ? '🛡️ Platform Support' : '👤 You'} · {safeFormat(r.createdAt, 'MMM d, h:mm a')}
                </p>
                <div className={`px-5 py-3 rounded-none text-sm leading-relaxed shadow-sm ${r.isAdmin ? 'bg-blue-50 text-[#0B1D3A] rounded-tl-none' : 'bg-[#0B1D3A] text-white rounded-tr-none'}`}>
                  {r.message}
                </div>
              </div>
            </div>
          ))}
        </div>

        {ticket?.status !== 'CLOSED' && (
          <div className="flex gap-3 pt-6 border-t border-gray-100">
            <input 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              className="inp flex-1" 
              placeholder="Type your reply to support team..." 
              onKeyDown={e => e.key === 'Enter' && handleRespond()} 
            />
            <button onClick={handleRespond} disabled={!message.trim() || respond.isPending} className="btn btn-primary px-8">
              Send <Send className="w-4 h-4 ml-2" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ManufacturerTicketsPage() {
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
      toast('✅ Ticket created! Support team will review shortly.', 'success');
      setShowForm(false); setForm({ subject: '', description: '', category: '', priority: 'LOW' });
    } catch { toast('Failed to create ticket', 'error'); }
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black" style={{ color: '#0B1D3A' }}>Support & Helpdesk</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Submit tickets for platform issues or manufacturing support.</p>
          </div>
          <button onClick={() => setShowForm(v => !v)} className="btn btn-primary shadow-lg shadow-orange-500/20">
            <Plus className="w-4 h-4" /> Raise New Ticket
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-none p-8 border border-orange-200 shadow-xl shadow-orange-500/5">
            <h2 className="text-xl font-bold mb-6" style={{ color: '#0B1D3A' }}>Create Support Request</h2>
            <form onSubmit={handleCreate} className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <label className="lbl lbl-req">Subject</label>
                  <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="inp" required placeholder="Short summary of the issue" />
                </div>
                <div>
                  <label className="lbl lbl-req">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="inp" required>
                    <option value="">Select category</option>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl">Priority</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="inp">
                    {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="lbl lbl-req">Detailed Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={4} required placeholder="Tell us exactly what happened..." />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={createTicket.isPending} className="btn btn-primary">
                  {createTicket.isPending ? 'Submitting...' : 'Submit Ticket'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {isLoading ? Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-none p-6 animate-pulse border border-gray-100 shadow-sm" />)
          : (tickets as any[]).length === 0 ? (
            <div className="bg-white rounded-none p-20 text-center border border-dashed border-gray-200">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="text-gray-500 font-bold text-lg">No support tickets found.</p>
              <p className="text-sm text-gray-400 mt-1">If you have any platform issues, feel free to raise a ticket.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {(tickets as any[]).map((t: any) => (
                <div key={t.id} onClick={() => setSelectedId(t.id)}
                  className="bg-white rounded-none p-6 cursor-pointer border border-gray-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all group">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] font-black font-mono text-orange-500 px-2 py-0.5 bg-orange-50 rounded">{t.ticketNumber}</span>
                        <span className={`badge ${BDG[t.status] || 'badge-new'}`}>{t.status?.replace('_', ' ')}</span>
                        <span className="tag text-[10px] font-bold uppercase tracking-tighter" style={{ background: '#F8F9FC' }}>{t.category}</span>
                      </div>
                      <h3 className="font-bold text-[#0B1D3A] text-lg group-hover:text-orange-500 transition-colors">{t.subject}</h3>
                      <div className="flex items-center gap-4 mt-3">
                         <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                            <Clock className="w-3.5 h-3.5" /> {safeFormat(t.createdAt, 'MMM d, yyyy')}
                         </div>
                         <div className="w-1 h-1 rounded-none bg-gray-200" />
                         <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Priority: {t.priority}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <span className="text-xs font-bold text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">View Details →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
  );
}
