import { BuyerLayout } from '@/components/layout/BuyerLayout';
'use client';
import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { Send, MessageSquare, Search } from 'lucide-react';

export default function BuyerMessagesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState('');

  const { data: convos = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => { const d = await messagesApi.getConversations(); return Array.isArray(d) ? d : (d?.data ?? []); },
    refetchInterval: 5000,
  });

  const { data: msgs } = useQuery({
    queryKey: ['messages', active],
    queryFn: async () => { const d = await messagesApi.getMessages(active!); return Array.isArray(d) ? d : (d?.data ?? []); },
    enabled: !!active,
    refetchInterval: 3000,
  });

  const send = useMutation({
    mutationFn: () => messagesApi.sendMessage(active!, draft),
    onSuccess: () => {
      setDraft('');
      qc.invalidateQueries({ queryKey: ['messages', active] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs]);

  const getOtherParticipant = (c: any) =>
    c.participants?.find((p: any) => p.userId !== user?.id)?.user;

  const filtered = (convos as any[]).filter(c => {
    if (!search) return true;
    const other = getOtherParticipant(c);
    const s = search.toLowerCase();
    return other?.name?.toLowerCase().includes(s) ||
           other?.email?.toLowerCase().includes(s) ||
           c.title?.toLowerCase().includes(s);
  });

  const activeConvo = (convos as any[]).find((c: any) => c.id === active);
  const otherUser = activeConvo ? getOtherParticipant(activeConvo) : null;

  return (

    <BuyerLayout>
    <div style={{ display:'flex', height:'calc(100vh - 80px)', background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
      {/* Sidebar */}
      <div style={{ width:280, borderRight:'1px solid #EEF1F6', display:'flex', flexDirection:'column', flexShrink:0 }}>
        <div style={{ padding:'16px 16px 10px' }}>
          <h2 style={{ fontWeight:700, fontSize:15, color:'#0B1D3A', marginBottom:10 }}>Messages</h2>
          <div style={{ position:'relative' }}>
            <Search size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#9AA3B5', pointerEvents:'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..."
              style={{ width:'100%', padding:'8px 12px 8px 30px', borderRadius:8, border:'1.5px solid #EEF1F6', fontSize:12, outline:'none', fontFamily:'inherit', boxSizing:'border-box' }}
              onFocus={e => e.target.style.borderColor='#F5A623'}
              onBlur={e => e.target.style.borderColor='#EEF1F6'}
            />
          </div>
        </div>

        <div style={{ flex:1, overflowY:'auto' }}>
          {!(convos as any[]).length ? (
            <div style={{ padding:'40px 20px', textAlign:'center', color:'#9AA3B5' }}>
              <MessageSquare size={32} style={{ margin:'0 auto 8px', opacity:.3 }} />
              <p style={{ fontSize:13 }}>No conversations yet</p>
              <p style={{ fontSize:11, marginTop:4 }}>Accept a quote to start chatting with a supplier</p>
            </div>
          ) : (
            filtered.map((c: any) => {
              const other = getOtherParticipant(c);
              const lastMsg = c.messages?.[c.messages.length - 1];
              const isActive = c.id === active;
              return (
                <button key={c.id} onClick={() => setActive(c.id)}
                  style={{ display:'block', width:'100%', textAlign:'left', padding:'12px 16px', border:'none', cursor:'pointer', transition:'background .15s', borderBottom:'1px solid #F8F9FC', borderLeft:`3px solid ${isActive ? '#F5A623' : 'transparent'}`, background: isActive ? '#FFF9EE' : 'transparent', fontFamily:'inherit' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#0B1D3A,#1A3157)', display:'flex', alignItems:'center', justifyContent:'center', color:'#F5A623', fontWeight:800, fontSize:13, flexShrink:0 }}>
                      {(other?.name || 'S')[0]}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:13, fontWeight:600, color:'#0B1D3A', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                        {other?.name || other?.email || c.title || 'Conversation'}
                      </p>
                    </div>
                    {lastMsg && (
                      <span style={{ fontSize:10, color:'#9AA3B5', flexShrink:0 }}>
                        {new Date(lastMsg.createdAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <p style={{ fontSize:11, color:'#9AA3B5', paddingLeft:40, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                      {lastMsg.senderId === user?.id ? 'You: ' : ''}{lastMsg.content}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat window */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', background:'#F8F9FC' }}>
        {!active ? (
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', color:'#9AA3B5', gap:12 }}>
            <MessageSquare size={48} style={{ opacity:.2 }} />
            <p style={{ fontSize:15, fontWeight:600, color:'#0B1D3A' }}>Select a conversation</p>
            <p style={{ fontSize:13 }}>Choose from your conversations on the left</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{ padding:'14px 20px', background:'#fff', borderBottom:'1px solid #EEF1F6', display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#0B1D3A,#1A3157)', display:'flex', alignItems:'center', justifyContent:'center', color:'#F5A623', fontWeight:800, flexShrink:0 }}>
                {(otherUser?.name || 'S')[0]}
              </div>
              <div>
                <p style={{ fontSize:14, fontWeight:700, color:'#0B1D3A' }}>{otherUser?.name || otherUser?.email || 'Supplier'}</p>
                <p style={{ fontSize:11, color:'#9AA3B5' }}>Supplier · {otherUser?.email}</p>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex:1, overflowY:'auto', padding:'16px 20px', display:'flex', flexDirection:'column', gap:10 }}>
              {!(msgs as any[])?.length && (
                <div style={{ textAlign:'center', color:'#9AA3B5', fontSize:13, padding:32 }}>
                  No messages yet — start the conversation!
                </div>
              )}
              {(msgs as any[] || []).map((m: any) => {
                const mine = m.senderId === user?.id;
                return (
                  <div key={m.id} style={{ display:'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                    <div style={{ maxWidth:'72%', padding:'10px 14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: mine ? '#0B1D3A' : '#fff', color: mine ? '#fff' : '#0B1D3A', fontSize:14, lineHeight:1.5, border: mine ? 'none' : '1px solid #EEF1F6', boxShadow:'0 1px 4px rgba(11,29,58,.06)' }}>
                      {m.content}
                      <div style={{ fontSize:10, color: mine ? 'rgba(255,255,255,.4)' : '#D8DDE8', marginTop:4, textAlign:'right' }}>
                        {new Date(m.createdAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding:'12px 16px', background:'#fff', borderTop:'1px solid #EEF1F6', display:'flex', gap:8, alignItems:'flex-end' }}>
              <textarea
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (draft.trim()) send.mutate(); } }}
                placeholder="Type a message... (Enter to send)"
                rows={1}
                style={{ flex:1, padding:'10px 14px', borderRadius:10, border:'1.5px solid #EEF1F6', fontSize:13, fontFamily:'inherit', color:'#0B1D3A', outline:'none', resize:'none', maxHeight:120, lineHeight:1.5, transition:'border-color .2s' }}
                onFocus={e => e.target.style.borderColor='#F5A623'}
                onBlur={e => e.target.style.borderColor='#EEF1F6'}
              />
              <button
                onClick={() => draft.trim() && send.mutate()}
                disabled={!draft.trim() || send.isPending}
                style={{ width:42, height:42, borderRadius:10, background: draft.trim() ? '#0B1D3A' : '#F8F9FC', border:'none', cursor: draft.trim() ? 'pointer' : 'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .15s' }}>
                <Send size={16} color={draft.trim() ? '#F5A623' : '#D8DDE8'} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
      </BuyerLayout>
  );

}
