'use client';
import { useAuth } from '@/store/auth';
import { useState } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useTickets, useCreateTicket, useTicket, useRespondToTicket } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { Plus, MessageSquare, Clock, CheckCircle2, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const BDG: Record<string,any> = { OPEN: 'badge-new', IN_PROGRESS: 'badge-inprogress', RESOLVED: 'badge-approved', CLOSED: 'badge-closed' };
const CATS = ['General Inquiry', 'Payment Issue', 'Supplier Complaint', 'RFQ Problem', 'Account Issue', 'Technical Support', 'Shipping Issue', 'Other'];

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

  if (isLoading) return <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-40" /></div>;

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-orange-500" style={{ color: '#9AA3B5' }}>
        <ArrowLeft className="w-4 h-4" />Back to Tickets
      </button>
      <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #EEF1F6' }}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black font-mono" style={{ color: '#F5A623' }}>{ticket?.ticketNumber}</span>
              <span className={`badge ${BDG[ticket?.status] || 'badge-new'}`}>{ticket?.status?.replace('_', ' ')}</span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: '#0B1D3A' }}>{ticket?.subject}</h2>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Category: {ticket?.category} · Priority: {ticket?.priority}</p>
          </div>
        </div>
        <div className="p-4 rounded-xl mb-4" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
          <p className="text-sm leading-relaxed" style={{ color: '#5A6680' }}>{ticket?.description}</p>
        </div>

        {/* Responses */}
        <div className="space-y-3 mb-5">
          {(ticket?.responses ?? []).map((r: any) => (
            <div key={r.id} className={`flex ${r.isAdmin ? 'justify-start' : 'justify-end'}`}>
              <div className="max-w-lg">
                <p className="text-xs font-semibold mb-1" style={{ color: '#9AA3B5' }}>
                  {r.isAdmin ? '🛡️ GullyHub Support' : '👤 You'} · {safeFormat(r.createdAt, 'MMM d, h:mm a')}
                </p>
                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={{ background: r.isAdmin ? '#EFF6FF' : '#0B1D3A', color: r.isAdmin ? '#0B1D3A' : '#fff' }}>
                  {r.message}
                </div>
              </div>
            </div>
          ))}
        </div>

        {ticket?.status !== 'CLOSED' && (
          <div className="flex gap-3">
            <input value={message} onChange={e => setMessage(e.target.value)} className="inp flex-1 text-sm"
              placeholder="Type your reply..." onKeyDown={e => e.key === 'Enter' && handleRespond()} />
            <button onClick={handleRespond} disabled={!message.trim() || respond.isPending} className="btn btn-primary flex-shrink-0">
              <Send className="w-4 h-4" />Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BuyerTicketsPage() {
  const { data: ticketsRes, isLoading } = useTickets();
  const tickets: any[] = ticketsRes?.data ?? ticketsRes ?? [];
  const createTicket = useCreateTicket();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: '', description: '', category: '', priority: 'MEDIUM' });

  if (selectedId) return <BuyerLayout><TicketDetail id={selectedId} onBack={() => setSelectedId(null)} /></BuyerLayout>;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject || !form.description || !form.category) { toast('Please fill all required fields', 'warning'); return; }
    try {
      await createTicket.mutateAsync(form);
      toast('🎫 Ticket created! Our support team will respond within 24 hours.', 'success');
      setShowForm(false); setForm({ subject: '', description: '', category: '', priority: 'MEDIUM' });
    } catch { toast('Failed to create ticket', 'error'); }
  };

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Support Tickets</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Get help from our support team</p>
          </div>
          <button onClick={() => setShowForm(v => !v)} className="btn btn-primary">
            <Plus className="w-4 h-4" />Raise Ticket
          </button>
        </div>

        {/* New ticket form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #FECD6A', boxShadow: '0 4px 16px rgba(245,166,35,.15)' }}>
            <h2 className="font-bold mb-4" style={{ color: '#0B1D3A' }}>Create New Support Ticket</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="lbl lbl-req">Subject</label><input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="inp" required placeholder="Brief description of your issue" /></div>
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
                <div className="col-span-2"><label className="lbl lbl-req">Detailed Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={4} required placeholder="Describe your issue in detail..." />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={createTicket.isPending} className="btn btn-primary">{createTicket.isPending ? 'Creating...' : 'Submit Ticket'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Ticket list */}
        {isLoading ? (
          <div className="space-y-3">{Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-xl p-4" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-12" /></div>)}</div>
        ) : (tickets as any[]).length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center" style={{ border: '1px solid #EEF1F6' }}>
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: '#9AA3B5' }} />
            <p className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>No tickets yet</p>
            <p className="text-sm mb-5" style={{ color: '#9AA3B5' }}>Need help? Create a support ticket and we'll respond within 24 hours</p>
            <button onClick={() => setShowForm(true)} className="btn btn-primary">Raise Your First Ticket</button>
          </div>
        ) : (
          <div className="space-y-3">
            {(tickets as any[]).map((t: any) => (
              <div key={t.id} onClick={() => setSelectedId(t.id)}
                className="bg-white rounded-xl p-4 cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5"
                style={{ border: '1px solid #EEF1F6' }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-black font-mono" style={{ color: '#F5A623' }}>{t.ticketNumber}</span>
                      <span className={`badge ${BDG[t.status] || 'badge-new'}`}>{t.status?.replace('_', ' ')}</span>
                      <span className="tag text-xs">{t.category}</span>
                    </div>
                    <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{t.subject}</p>
                    <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: '#9AA3B5' }}>
                      <Clock className="w-3 h-3" />{safeFormat(t.createdAt, 'MMM d, yyyy')} · Priority: {t.priority}
                    </p>
                  </div>
                  <span className="text-xs font-bold" style={{ color: '#F5A623' }}>View →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BuyerLayout>
  );
}
