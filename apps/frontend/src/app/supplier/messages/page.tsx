'use client';
import { useEffect, useState, useRef } from 'react';
import { messagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { Send, MessageSquare, User, Clock, Search, MoreVertical, CheckCheck } from 'lucide-react';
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

export default function SupplierMessages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null); // full conversation object
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConvos = async () => {
    try {
      const d: any = await messagesApi.getConversations();
      setConversations(Array.isArray(d) ? d : d?.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = (id: string) => messagesApi.getMessages(id).then((d: any) => setMessages(Array.isArray(d) ? d : d?.data ?? [])).catch(()=>{});

  useEffect(() => { loadConvos(); const t = setInterval(loadConvos, 5000); return () => clearInterval(t); }, []);
  useEffect(() => { if (active) { loadMessages(active.id); const t = setInterval(()=>loadMessages(active.id), 3000); return ()=>clearInterval(t); } }, [active]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const send = async () => {
    if (!draft.trim() || !active) return;
    setSending(true);
    try {
      await messagesApi.sendMessage(active.id, draft);
      setDraft('');
      loadMessages(active.id);
    } finally { setSending(false); }
  };

  if (loading && !conversations.length) return <BrandedLoader message="ESTABLISHING SECURE CONNECTION..." />;

  return (
    <div style={{ padding: '32px 24px', height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>
      <Breadcrumbs items={[{ label: 'Messages', href: '/supplier/messages' }]} customRoot={{ label: 'Supplier', href: '/supplier/dashboard' }} />
      
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG }}>Industrial Inbox</h1>
        <p style={{ color: MUTED, fontSize: 15 }}>Real-time coordination with buyers and procurement teams.</p>
      </div>

      <div style={{ flex: 1, display: 'flex', background: SURFACE, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{ width: 340, borderRight: `1px solid ${BORDER}`, display: 'flex', flexDirection: 'column', background: '#F8F9FC' }}>
          <div style={{ padding: '24px', borderBottom: `1px solid ${BORDER}`, background: SURFACE }}>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                placeholder="Search conversations..." 
                style={{ 
                  width: '100%', padding: '10px 12px 10px 36px', border: `1px solid ${BORDER}`, 
                  fontSize: 13, fontWeight: 700, fontFamily: 'inherit' 
                }} 
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {!conversations.length ? (
              <div style={{ padding: 40, textAlign: 'center', color: MUTED, fontSize: 14 }}>
                <MessageSquare size={48} style={{ margin: '0 auto 16px', opacity: 0.1 }} />
                <p style={{ fontWeight: 800 }}>No active threads</p>
                <p style={{ fontSize: 12, marginTop: 4 }}>Messages from buyers will appear here.</p>
              </div>
            ) : conversations.map(c => {
              const other = c.participants?.find((p:any) => p.userId !== user?.id);
              const last = c.messages?.[0];
              const isActive = active?.id === c.id;
              
              return (
                <div 
                  key={c.id} 
                  onClick={() => setActive(c)} 
                  style={{ 
                    padding: '20px 24px', borderBottom: `1px solid ${BORDER}`, cursor: 'pointer', 
                    background: isActive ? SURFACE : 'transparent',
                    borderLeft: `4px solid ${isActive ? ACCENT : 'transparent'}`,
                    transition: 'all 0.2s' 
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                      {other?.user?.name || c.title || 'Inquiry Coordination'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      {last && (
                        <span style={{ fontSize: 10, color: MUTED, fontWeight: 700 }}>
                          {new Date(last.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                      {c.unreadCount > 0 && (
                        <span style={{ background: '#EF4444', color: '#fff', fontSize: 9, fontWeight: 900, padding: '2px 6px', borderRadius: '10px' }}>
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {last && (
                      <p style={{ 
                        fontSize: 12, color: c.unreadCount > 0 ? TEXT : MUTED, 
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        fontWeight: c.unreadCount > 0 ? 800 : 500
                      }}>
                        {last.content}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: SURFACE }}>
          {!active ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: MUTED }}>
              <div style={{ width: 80, height: 80, background: '#F8F9FC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                <MessageSquare size={32} style={{ opacity: 0.3 }} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Select a Thread</h3>
              <p style={{ fontSize: 14 }}>Open a conversation to coordinate on production leads.</p>
            </div>
          ) : (
            <>
              <div style={{ padding: '16px 32px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: SURFACE, zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, background: NAV_BG, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={20} color={SURFACE} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: NAV_BG }}>
                      {active.participants?.find((p:any) => p.userId !== user?.id)?.user?.name || active.title || 'Inquiry Coordination'}
                    </div>
                    <div style={{ fontSize: 11, color: '#10B981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ width: 6, height: 6, background: '#10B981', borderRadius: '50%' }} /> ONLINE NOW
                    </div>
                  </div>
                </div>
                <button style={{ background: 'none', border: 'none', color: MUTED, cursor: 'pointer' }}><MoreVertical size={20} /></button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '32px', display: 'flex', flexDirection: 'column', gap: 16, background: '#F4F7FA' }}>
                {messages.map((m:any) => {
                  const mine = m.senderId === user?.id;
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                      <div style={{ 
                        maxWidth: '65%', padding: '16px 20px', 
                        background: mine ? NAV_BG : SURFACE, 
                        color: mine ? SURFACE : NAV_BG, 
                        fontSize: 14, lineHeight: 1.6, fontWeight: 600,
                        boxShadow: mine ? '0 10px 30px rgba(11,29,58,0.15)' : '0 2px 10px rgba(0,0,0,0.03)',
                        border: mine ? 'none' : `1px solid ${BORDER}`,
                        position: 'relative'
                      }}>
                        {m.content}
                        <div style={{ 
                          fontSize: 10, color: mine ? 'rgba(255,255,255,0.4)' : MUTED, 
                          marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end'
                        }}>
                          {new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          {mine && <CheckCheck size={12} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <div style={{ padding: '24px 32px', borderTop: `1px solid ${BORDER}`, background: SURFACE }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <input 
                    value={draft} 
                    onChange={e => setDraft(e.target.value)} 
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} 
                    placeholder="Type your industrial coordination message..." 
                    style={{ 
                      flex: 1, padding: '14px 20px', border: `1px solid ${BORDER}`, 
                      background: '#F8F9FC', fontSize: 14, fontWeight: 700, fontFamily: 'inherit'
                    }} 
                  />
                  <button 
                    onClick={send} 
                    disabled={!draft.trim() || sending} 
                    style={{ 
                      background: ACCENT, color: NAV_BG, border: 'none', 
                      padding: '14px 24px', fontWeight: 900, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 10
                    }}
                  >
                    <Send size={18} /> SEND
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
