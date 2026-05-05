'use client';
import { useEffect, useState, useRef } from 'react';
import { messagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { Send, MessageSquare } from 'lucide-react';

export default function SupplierMessages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null); // full conversation object
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConvos = () => messagesApi.getConversations().then((d: any) => setConversations(Array.isArray(d) ? d : d?.data ?? [])).catch(()=>{});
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

  return (
    <div style={{ display:'flex', height:'calc(100vh - 108px)', background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
      {/* Sidebar */}
      <div style={{ width:280, borderRight:'1px solid #EEF1F6', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'16px 20px', borderBottom:'1px solid #EEF1F6' }}>
          <h2 style={{ fontSize:15, fontWeight:700, color:'#0B1D3A' }}>Messages</h2>
          <p style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>{conversations.length} conversation{conversations.length!==1?'s':''}</p>
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {!conversations.length ? (
            <div style={{ padding:40, textAlign:'center', color:'#9AA3B5', fontSize:14 }}>
              <MessageSquare size={32} style={{ margin:'0 auto 8px', opacity:.3 }} />
              <p>No conversations yet</p>
            </div>
          ) : conversations.map(c => {
            const other = c.participants?.find((p:any) => p.userId !== user?.id);
            const last = c.messages?.[0];
            return (
              <div key={c.id} onClick={() => setActive(c)} style={{ padding:'12px 20px', borderBottom:'1px solid #F8F9FC', cursor:'pointer', background:active?.id===c.id?'#FFF4DC':'transparent', transition:'background .15s' }}>
                <div style={{ fontSize:14, fontWeight:600, color:'#0B1D3A', marginBottom:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {other?.user?.name || c.title || 'Conversation'}
                </div>
                {last && <div style={{ fontSize:12, color:'#9AA3B5', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{last.content}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat */}
      <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
        {!active ? (
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', color:'#9AA3B5' }}>
            <MessageSquare size={48} style={{ marginBottom:16, opacity:.3 }} />
            <p style={{ fontSize:15, fontWeight:600 }}>Select a conversation</p>
          </div>
        ) : (
          <>
            <div style={{ padding:'12px 20px', borderBottom:'1px solid #EEF1F6', background:'#F8F9FC' }}>
              <div style={{ fontSize:15, fontWeight:700, color:'#0B1D3A' }}>
                {active.participants?.find((p:any) => p.userId !== user?.id)?.user?.name || active.title || 'Chat'}
              </div>
            </div>
            <div style={{ flex:1, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:10 }}>
              {messages.map((m:any) => {
                const mine = m.senderId === user?.id;
                return (
                  <div key={m.id} style={{ display:'flex', justifyContent:mine?'flex-end':'flex-start' }}>
                    <div style={{ maxWidth:'70%', padding:'10px 14px', borderRadius:mine?'16px 16px 4px 16px':'16px 16px 16px 4px', background:mine?'#0B1D3A':'#F8F9FC', color:mine?'#fff':'#0B1D3A', fontSize:14, lineHeight:1.5, border:mine?'none':'1px solid #EEF1F6' }}>
                      {m.content}
                      <div style={{ fontSize:10, color:mine?'rgba(255,255,255,.4)':'#9AA3B5', marginTop:4, textAlign:'right' }}>
                        {new Date(m.createdAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
            <div style={{ padding:'12px 20px', borderTop:'1px solid #EEF1F6', display:'flex', gap:8 }}>
              <input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()} placeholder="Type a message..." className="inp" style={{ flex:1 }} />
              <button onClick={send} disabled={!draft.trim()||sending} className="btn btn-primary" style={{ padding:'11px 18px' }}>
                <Send size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
