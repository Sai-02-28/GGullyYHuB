'use client';
import { useState } from 'react';
import { useTickets, useCreateTicket, useTicket, useRespondToTicket } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { 
  Plus, MessageSquare, Clock, ArrowLeft, Send, 
  Truck, ShieldAlert, CheckCircle2, History,
  Tag, AlertCircle, Search, Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };

const STATUS_MAP: Record<string, any> = { 
  OPEN: { label: 'OPEN', color: ACCENT, bg: `${ACCENT}10` }, 
  IN_PROGRESS: { label: 'IN PROGRESS', color: CYAN, bg: `${CYAN}10` }, 
  RESOLVED: { label: 'RESOLVED', color: '#10B981', bg: '#10B98110' }, 
  CLOSED: { label: 'CLOSED', color: MUTED, bg: '#F8F9FC' } 
};

const CATS = ['Freight Inquiry', 'Payment & Payouts', 'Route Matching', 'Technical Issues', 'Accident/Delay Report', 'Disputes', 'Other'];

function TicketDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: ticket, isLoading } = useTicket(id);
  const respond = useRespondToTicket(id);
  const { toast } = useToast();
  const [message, setMessage] = useState('');

  const handleRespond = async () => {
    if (!message.trim()) return;
    try { 
      await respond.mutateAsync(message); 
      setMessage(''); 
      toast('Operational update sent!', 'success'); 
    } catch { 
      toast('Transmission failed', 'error'); 
    }
  };

  if (isLoading) return <BrandedLoader message="RETRIEVING TICKET HISTORY..." />;

  const status = STATUS_MAP[ticket?.status] || STATUS_MAP.OPEN;

  return (
    <div style={{ padding: '32px 24px' }}>
      <button 
        onClick={onBack} 
        style={{ 
          display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', 
          color: MUTED, fontSize: 13, fontWeight: 800, cursor: 'pointer', marginBottom: 24,
          textTransform: 'uppercase', letterSpacing: '0.05em'
        }}
      >
        <ArrowLeft size={16} /> Back to Desk
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32, alignItems: 'start' }}>
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: CYAN, background: `${CYAN}10`, padding: '4px 10px', fontFamily: 'monospace' }}>#{ticket?.ticketNumber}</span>
                <span style={{ fontSize: 10, fontWeight: 900, color: status.color, background: status.bg, padding: '4px 10px', letterSpacing: '0.05em' }}>{status.label}</span>
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>{ticket?.subject}</h1>
              <div style={{ display: 'flex', gap: 16, fontSize: 12, color: MUTED }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Tag size={14} /> {ticket?.category}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> Created {safeFormat(ticket?.createdAt, 'MMM d, h:mm a')}</div>
              </div>
            </div>
          </div>

          <div style={{ background: '#F8F9FC', padding: 24, borderLeft: `4px solid ${ACCENT}`, marginBottom: 40 }}>
            <p style={{ fontSize: 14, color: TEXT, lineHeight: 1.6, fontWeight: 600 }}>{ticket?.description}</p>
          </div>

          {/* Conversation Thread */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 40 }}>
            {(ticket?.responses ?? []).map((r: any) => (
              <div key={r.id} style={{ display: 'flex', justifyContent: r.isAdmin ? 'flex-start' : 'flex-end' }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, justifyContent: r.isAdmin ? 'flex-start' : 'flex-end' }}>
                    <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {r.isAdmin ? 'Shield Support' : 'Fleet Operations'}
                    </p>
                    <span style={{ fontSize: 10, color: MUTED }}>· {safeFormat(r.createdAt, 'h:mm a')}</span>
                  </div>
                  <div style={{ 
                    padding: '16px 20px', 
                    background: r.isAdmin ? '#F4F7FA' : NAV_BG, 
                    color: r.isAdmin ? NAV_BG : SURFACE,
                    fontSize: 14, fontWeight: 600, lineHeight: 1.5,
                    border: r.isAdmin ? `1px solid ${BORDER}` : 'none'
                  }}>
                    {r.message}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {ticket?.status !== 'CLOSED' && (
            <div style={{ paddingTop: 32, borderTop: `1px solid ${BORDER}`, display: 'flex', gap: 16 }}>
              <input 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && handleRespond()}
                placeholder="Submit operational update or reply to support..." 
                style={{ 
                  flex: 1, padding: '14px 20px', border: `1px solid ${BORDER}`, 
                  background: '#F8F9FC', fontSize: 14, fontWeight: 700, fontFamily: 'inherit' 
                }}
              />
              <button 
                onClick={handleRespond} 
                disabled={!message.trim() || respond.isPending} 
                style={{ 
                  background: NAV_BG, color: SURFACE, border: 'none', 
                  padding: '14px 32px', fontWeight: 900, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 10
                }}
              >
                <Send size={18} /> SEND
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ background: NAV_BG, padding: 32 }}>
            <h3 style={{ fontSize: 13, fontWeight: 900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>Escalation Metadata</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: 16 }}>
                <p style={{ fontSize: 10, color: MUTED, fontWeight: 900, marginBottom: 4 }}>PRIORITY LEVEL</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={14} color={ticket?.priority === 'URGENT' ? ACCENT : CYAN} />
                  <span style={{ fontSize: 14, fontWeight: 900, color: SURFACE }}>{ticket?.priority}</span>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: 16 }}>
                <p style={{ fontSize: 10, color: MUTED, fontWeight: 900, marginBottom: 4 }}>OPERATIONAL CATEGORY</p>
                <span style={{ fontSize: 14, fontWeight: 900, color: SURFACE }}>{ticket?.category}</span>
              </div>
            </div>
          </div>
        </div>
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
      toast('✅ Escalation logged. Our support desk is investigating.', 'success');
      setShowForm(false); 
      setForm({ subject: '', description: '', category: '', priority: 'LOW' });
    } catch { 
      toast('Failed to log escalation', 'error'); 
    }
  };

  if (isLoading) return <BrandedLoader message="SYNCHRONIZING ESCALATIONS..." />;

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Support', href: '/logistics/tickets' }]} customRoot={{ label: 'Logistics', href: '/logistics/dashboard' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Escalation Desk</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Submit and track operational issues, payment disputes, or technical barriers.</p>
        </div>
        <button 
          onClick={() => setShowForm(v => !v)} 
          style={{ 
            background: NAV_BG, color: SURFACE, border: 'none', 
            padding: '12px 24px', fontWeight: 900, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 10
          }}
        >
          {showForm ? <Clock size={18} /> : <Plus size={18} />}
          {showForm ? 'VIEW RECENT' : 'NEW ESCALATION'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: showForm ? '1fr 400px' : '1fr', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {tickets.length === 0 ? (
            <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 80, textAlign: 'center' }}>
              <div style={{ width: 80, height: 80, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <ShieldAlert size={32} style={{ opacity: 0.1 }} />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>No Active Escalations</h3>
              <p style={{ color: MUTED, fontSize: 14 }}>Your operational status is currently optimal. All systems are green.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {tickets.map((t: any) => {
                const status = STATUS_MAP[t.status] || STATUS_MAP.OPEN;
                return (
                  <div 
                    key={t.id} 
                    onClick={() => setSelectedId(t.id)}
                    style={{ 
                      background: SURFACE, border: `1px solid ${BORDER}`, padding: '24px 32px', 
                      cursor: 'pointer', transition: 'all 0.2s', position: 'relative',
                      overflow: 'hidden'
                    }}
                    className="group"
                  >
                    <div style={{ position: 'absolute', top: 0, right: 0, opacity: 0.02, pointerEvents: 'none' }}>
                      <Truck size={120} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                          <span style={{ fontSize: 11, fontWeight: 900, color: CYAN, background: `${CYAN}10`, padding: '4px 10px', fontFamily: 'monospace' }}>#{t.ticketNumber}</span>
                          <span style={{ fontSize: 10, fontWeight: 900, color: status.color, background: status.bg, padding: '4px 10px', letterSpacing: '0.05em' }}>{status.label}</span>
                          <span style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t.category}</span>
                        </div>
                        <h3 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>{t.subject}</h3>
                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: MUTED }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><History size={14} /> Updated {safeFormat(t.createdAt, 'MMM d')}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><AlertCircle size={14} color={t.priority === 'URGENT' ? ACCENT : MUTED} /> {t.priority} PRIORITY</div>
                        </div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 900, color: CYAN, opacity: 0.6 }}>VIEW TICKET →</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {showForm && (
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 40, position: 'sticky', top: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Plus size={18} color={ACCENT} /> Raise Escalation
            </h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>SUBJECT</label>
                <input 
                  value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} 
                  className="inp" required placeholder="Concise issue summary" 
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>CATEGORY</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="inp" required>
                    <option value="">Select Category</option>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>PRIORITY</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="inp">
                    {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>INCIDENT DETAILS</label>
                <textarea 
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} 
                  className="inp" style={{ minHeight: 120 }} required 
                  placeholder="Provide order IDs, dates, and full context..." 
                />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button 
                  type="submit" disabled={createTicket.isPending} 
                  style={{ 
                    flex: 1, background: NAV_BG, color: SURFACE, border: 'none', 
                    padding: '14px', fontWeight: 900, cursor: 'pointer' 
                  }}
                >
                  {createTicket.isPending ? 'LOGGING...' : 'INITIATE ESCALATION'}
                </button>
                <button 
                  type="button" onClick={() => setShowForm(false)} 
                  style={{ padding: '14px 20px', background: 'none', border: `1px solid ${BORDER}`, color: MUTED, fontWeight: 800, cursor: 'pointer' }}
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
