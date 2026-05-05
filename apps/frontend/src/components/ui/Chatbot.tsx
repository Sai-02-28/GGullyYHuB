'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2, Sparkles } from 'lucide-react';
import { useAuth } from '@/store/auth';

interface Message { id: string; role: 'bot' | 'user'; text: string; ts: Date; }

// Context-aware knowledge base
const BOT_KNOWLEDGE: Record<string, string[]> = {
  greeting:    ['Hello! 👋', 'Hi there! 👋', 'Hey! 👋'],
  rfq:         ['To post a requirement (RFQ), click "Post New RFQ" in the navigation or go to /rfq. Fill in your product, quantity, and location — our matching engine will connect you with verified suppliers within hours!'],
  quote:       ['Your quotes appear at /buyer/quotes. You can compare prices, delivery timelines, and supplier ratings. Click "Accept" on the best offer, and you can start a chat with the supplier directly.'],
  message:     ['Messages are available at /buyer/messages. Each conversation is tied to an RFQ. You can chat with any supplier who has submitted a quote for your requirement.'],
  shipping:    ['For shipping, go to /buyer/shipping. Choose between Full Truck, Part Truck, or Courier. Fill in origin, destination, and weight — we\'ll show you transport quotes from verified logistics partners.'],
  ticket:      ['To raise a support ticket, go to /buyer/tickets and click "New Ticket". Our team responds within 24 hours. You can track status updates in the same page.'],
  supplier:    ['To verify a supplier, use /buyer/seller-verification. Enter their GST number, phone, or email to see their verification status, TrustSeal badge, and rating.'],
  profile:     ['Update your profile at /buyer/profile. A complete profile (Primary Details + Address + Business Info) increases your chances of getting better quote responses.'],
  payment:     ['Payment Protection covers verified transactions up to ₹10 lakh. Visit /buyer/payment-protection for coverage details. To file a claim, click "File Claim" and it creates a support ticket automatically.'],
  status:      ['Enquiry statuses: DRAFT (saved, not submitted) → NEW (submitted) → MATCHED (suppliers found) → IN_PROGRESS (quotes received) → CLOSED (completed).'],
  navigation:  ['Buyer portal pages: Dashboard, My Enquiries, Quotes, Messages, Profile, Know Your Seller, Payment Protection, Ship With GullyHub, Support Tickets.'],
};

const SUPPLIER_KNOWLEDGE: Record<string, string[]> = {
  enquiry:    ['Your matched enquiries are at /supplier/enquiries. Only RFQs that match your registered capabilities appear here. Click "Submit Quote" to send a bid.'],
  quote:      ['After submitting quotes, track them at /supplier/quotes. You\'ll see status: PENDING → VIEWED → ACCEPTED / REJECTED. Accepted quotes trigger an order.'],
  profile:    ['Update your supplier profile at /supplier/profile. Add capabilities, GST number, and a description. Getting approved by admin makes you eligible for enquiry matching.'],
  approval:   ['If your profile shows "Pending Approval", an admin needs to review it. This typically takes 1-2 business days. You\'ll get a notification once approved.'],
  message:    ['Chat with buyers at /supplier/messages. Once a buyer accepts your quote, you can coordinate delivery details and any specifics via chat.'],
};

function getBotResponse(text: string, role: string): string {
  const t = text.toLowerCase();
  const kb = role === 'MANUFACTURER' ? { ...BOT_KNOWLEDGE, ...SUPPLIER_KNOWLEDGE } : BOT_KNOWLEDGE;

  if (t.match(/^(hi|hello|hey|good morning|good evening|namaste)/)) {
    return `${kb.greeting[Math.floor(Math.random() * 3)]} I'm GullyBot, your GullyHub assistant. I can help you with RFQs, quotes, shipping, supplier verification, and more. What do you need help with?`;
  }
  if (t.match(/rfq|requirement|post|enquir/))    return kb.rfq?.[0]        || '';
  if (t.match(/quote|bid|price|offer/))          return role === 'MANUFACTURER' ? SUPPLIER_KNOWLEDGE.quote[0] : BOT_KNOWLEDGE.quote[0];
  if (t.match(/message|chat|talk|contact/))      return kb.message?.[0]    || '';
  if (t.match(/ship|logistic|truck|courier|transport/)) return BOT_KNOWLEDGE.shipping[0];
  if (t.match(/ticket|support|help|issue|problem/))     return BOT_KNOWLEDGE.ticket[0];
  if (t.match(/verify|gst|trust|seller/))               return BOT_KNOWLEDGE.supplier[0];
  if (t.match(/profile|account|detail|address/))        return kb.profile?.[0]   || '';
  if (t.match(/payment|protect|claim|cover/))           return BOT_KNOWLEDGE.payment[0];
  if (t.match(/status|track|progress/))                 return BOT_KNOWLEDGE.status[0];
  if (t.match(/approv|pending|review/))                 return SUPPLIER_KNOWLEDGE.approval?.[0] || "Check with admin for approval status. Typically takes 1-2 business days.";
  if (t.match(/navig|page|where|how|find/))             return BOT_KNOWLEDGE.navigation[0];
  if (t.match(/thank/))           return "You're welcome! 😊 Let me know if you need anything else.";
  if (t.match(/bye|goodbye/))     return "Goodbye! Have a great day. Come back anytime! 👋";

  return "I'm not sure about that specific query. Here's what I can help with:\n• Posting RFQs & getting quotes\n• Tracking enquiry status\n• Shipping & logistics\n• Supplier verification\n• Support tickets\n• Profile management\n\nTry asking something like \"How do I post an RFQ?\" or \"Where are my quotes?\"";
}

const QUICK_PROMPTS_BUYER = ['How do I post an RFQ?', 'Where are my quotes?', 'How do I verify a supplier?', 'How does shipping work?'];
const QUICK_PROMPTS_SUPPLIER = ['How do I get enquiries?', 'Where are my quotes?', 'How do I update my profile?', 'When will I get approved?'];

export function Chatbot() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0', role: 'bot', ts: new Date(),
      text: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm GullyBot. I can help you navigate GullyHub, understand your enquiry status, or answer any platform questions. What can I help you with?`,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open && !minimized) { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); setUnread(0); } }, [messages, open, minimized]);
  useEffect(() => { if (open && !minimized) { inputRef.current?.focus(); setUnread(0); } }, [open, minimized]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, ts: new Date() };
    setMessages(m => [...m, userMsg]);
    setDraft('');
    setTyping(true);

    await new Promise(r => setTimeout(r, 600 + Math.random() * 600));

    const response = getBotResponse(text, user?.role || 'BUYER');
    const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'bot', text: response, ts: new Date() };
    setMessages(m => [...m, botMsg]);
    setTyping(false);
    if (!open || minimized) setUnread(u => u + 1);
  }, [user?.role, open, minimized]);

  const quickPrompts = user?.role === 'MANUFACTURER' ? QUICK_PROMPTS_SUPPLIER : QUICK_PROMPTS_BUYER;

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => { setOpen(true); setUnread(0); }}
          style={{
            position: 'fixed', bottom: 28, right: 28, zIndex: 999,
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg,#0B1D3A,#1A3157)',
            border: '3px solid #F5A623', boxShadow: '0 8px 32px rgba(11,29,58,.4)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all .2s', animation: 'pulse 2s infinite',
          }}
        >
          <MessageCircle size={22} color="#F5A623" />
          {unread > 0 && (
            <span style={{ position: 'absolute', top: -4, right: -4, background: '#EF4444', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
              {unread}
            </span>
          )}
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
          width: 360, height: minimized ? 56 : 520,
          background: '#fff', borderRadius: 16,
          boxShadow: '0 16px 56px rgba(11,29,58,.25)',
          border: '1px solid #EEF1F6',
          display: 'flex', flexDirection: 'column',
          transition: 'height .25s ease',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg,#0B1D3A,#1A3157)',
            padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
            flexShrink: 0, cursor: minimized ? 'pointer' : 'default',
          }} onClick={() => minimized && setMinimized(false)}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(245,166,35,.2)', border: '2px solid #F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot size={18} color="#F5A623" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>GullyBot</div>
              <div style={{ color: 'rgba(255,255,255,.5)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#2ECC71' }} />
                Always here to help
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => setMinimized(m => !m)} style={{ background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: 6, padding: '4px 6px', cursor: 'pointer', color: 'rgba(255,255,255,.6)' }}>
                {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
              </button>
              <button onClick={() => setOpen(false)} style={{ background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: 6, padding: '4px 6px', cursor: 'pointer', color: 'rgba(255,255,255,.6)' }}>
                <X size={13} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: '#F8F9FC' }}>
                {messages.map(msg => (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 8 }}>
                    {msg.role === 'bot' && (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#0B1D3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, alignSelf: 'flex-end' }}>
                        <Bot size={13} color="#F5A623" />
                      </div>
                    )}
                    <div style={{
                      maxWidth: '78%',
                      padding: '9px 12px',
                      borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: msg.role === 'user' ? '#0B1D3A' : '#fff',
                      color: msg.role === 'user' ? '#fff' : '#0B1D3A',
                      fontSize: 13, lineHeight: 1.5,
                      border: msg.role === 'bot' ? '1px solid #EEF1F6' : 'none',
                      boxShadow: '0 1px 4px rgba(11,29,58,.06)',
                      whiteSpace: 'pre-wrap',
                    }}>
                      {msg.text}
                    </div>
                    {msg.role === 'user' && (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, alignSelf: 'flex-end' }}>
                        <User size={13} color="#0B1D3A" />
                      </div>
                    )}
                  </div>
                ))}
                {typing && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#0B1D3A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Bot size={13} color="#F5A623" />
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #EEF1F6', borderRadius: '16px 16px 16px 4px', padding: '10px 14px', display: 'flex', gap: 4 }}>
                      {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#9AA3B5', animation: `bounce 1s ${i * 0.15}s infinite` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Quick prompts */}
              {messages.length <= 1 && (
                <div style={{ padding: '8px 12px', background: '#fff', borderTop: '1px solid #F8F9FC', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {quickPrompts.map(p => (
                    <button key={p} onClick={() => sendMessage(p)} style={{
                      padding: '5px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                      background: '#FFF4DC', border: '1px solid #F5A62355', color: '#0B1D3A',
                      transition: 'all .15s', fontFamily: 'inherit',
                    }}>
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div style={{ padding: '10px 12px', background: '#fff', borderTop: '1px solid #EEF1F6', display: 'flex', gap: 8 }}>
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(draft); } }}
                  placeholder="Ask me anything..."
                  style={{
                    flex: 1, padding: '9px 12px', borderRadius: 8, border: '1.5px solid #EEF1F6',
                    fontSize: 13, fontFamily: 'inherit', color: '#0B1D3A', outline: 'none', background: '#F8F9FC',
                    transition: 'border-color .15s',
                  }}
                  onFocus={e => e.target.style.borderColor = '#F5A623'}
                  onBlur={e => e.target.style.borderColor = '#EEF1F6'}
                />
                <button
                  onClick={() => sendMessage(draft)}
                  disabled={!draft.trim() || typing}
                  style={{
                    width: 38, height: 38, borderRadius: 8, background: draft.trim() ? '#0B1D3A' : '#F8F9FC',
                    border: 'none', cursor: draft.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .15s',
                  }}
                >
                  <Send size={15} color={draft.trim() ? '#F5A623' : '#D8DDE8'} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes pulse { 0%,100%{box-shadow:0 8px 32px rgba(11,29,58,.4),0 0 0 0 rgba(245,166,35,.4)} 50%{box-shadow:0 8px 32px rgba(11,29,58,.4),0 0 0 8px rgba(245,166,35,0)} }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      `}</style>
    </>
  );
}
