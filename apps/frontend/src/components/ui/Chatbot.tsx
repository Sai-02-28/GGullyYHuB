'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Minimize2, Maximize2, Info } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { apiClient } from '@/lib/api';

interface Message { id: string; role: 'bot' | 'user'; text: string; ts: Date; actions?: QuickAction[]; }
interface QuickAction { label: string; query: string; }

const ROLE_CONFIG: Record<string, { greeting: string; color: string; quickActions: QuickAction[] }> = {
  BUYER: {
    greeting: "I can help you find suppliers, track enquiries, compare quotes, and manage shipments. What do you need?",
    color: '#3B82F6',
    quickActions: [
      { label: '📋 My Enquiries', query: 'Show my enquiries' },
      { label: '💰 My Quotes', query: 'Where are my quotes?' },
      { label: '🔍 Find Suppliers', query: 'Find CNC suppliers' },
    ],
  },
  MANUFACTURER: {
    greeting: "I can help you manage enquiries, submit quotes, track orders, and grow your business. Ask me anything!",
    color: '#F5A623',
    quickActions: [
      { label: '📥 Latest Enquiries', query: 'Show latest enquiries' },
      { label: '💰 My Quotes', query: 'Show my quotes' },
    ],
  },
  ADMIN: {
    greeting: "I can help with platform analytics and management.",
    color: '#F5A623',
    quickActions: [],
  }
};

async function getSmartResponse(text: string, role: string): Promise<{ text: string; actions?: QuickAction[] }> {
  const t = text.toLowerCase();
  if (t.match(/^(hi|hello|hey)/)) {
    const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.BUYER;
    return { text: `Hello! 👋 I'm your GullyHub assistant. ${cfg.greeting}`, actions: cfg.quickActions };
  }
  return { text: "I'm here to help with your business needs on GullyHub." };
}

import { usePathname } from 'next/navigation';

export function Chatbot() {
  const pathname = usePathname();
  const { user } = useAuth();
  
  // Hide on auth pages and landing page
  if (pathname === '/' || pathname.startsWith('/auth')) return null;

  const role = user?.role || 'BUYER';
  if (role === 'ADMIN') return null;
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.BUYER;

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{
    id: '0', role: 'bot', ts: new Date(),
    text: `Hi! 👋 I'm your GullyHub assistant. ${cfg.greeting}`,
    actions: cfg.quickActions,
  }]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open && !minimized) bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open, minimized]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, ts: new Date() };
    setMessages(m => [...m, userMsg]);
    setDraft('');
    setTyping(true);

    try {
      const response = await getSmartResponse(text, role);
      const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'bot', text: response.text, ts: new Date(), actions: response.actions };
      setMessages(m => [...m, botMsg]);
    } catch {
      setMessages(m => [...m, { id: (Date.now() + 1).toString(), role: 'bot', text: "Sorry, I encountered an error.", ts: new Date() }]);
    }
    setTyping(false);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-7 right-7 z-[999] w-14 h-14 bg-[#0B1D3A] border-2 border-[#F5A623] flex items-center justify-center transition-all hover:scale-110 shadow-lg"
        >
          <img src="/gully-logo.jpg" alt="GullyHub" className="h-8 w-auto object-contain" />
        </button>
      )}

      {open && (
        <div className={`fixed bottom-7 right-7 z-[1000] w-80 bg-white border border-[#EEF1F6] shadow-2xl flex flex-col transition-all ${minimized ? 'h-14' : 'h-[480px]'}`}>
          <div className="bg-[#0B1D3A] p-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 border border-white/20 flex items-center justify-center">
                <img src="/gully-logo.jpg" alt="" className="h-5 w-auto" />
              </div>
              <span className="text-sm font-bold">Assistant</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setMinimized(!minimized)} className="p-1 hover:bg-white/10"><Minimize2 size={14} /></button>
              <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/10"><X size={14} /></button>
            </div>
          </div>

          {!minimized && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F9FC]">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 text-xs leading-relaxed ${msg.role === 'user' ? 'bg-[#3B82F6] text-white' : 'bg-white text-[#0B1D3A] border border-[#EEF1F6]'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="p-3 border-t border-[#EEF1F6] flex gap-2">
                <input 
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage(draft)}
                  placeholder="Ask me anything..."
                  className="flex-1 p-2 text-xs border border-[#EEF1F6] outline-none focus:border-[#F5A623]"
                />
                <button 
                  onClick={() => sendMessage(draft)}
                  disabled={!draft.trim() || typing}
                  className="w-10 h-10 bg-[#0B1D3A] text-[#F5A623] flex items-center justify-center disabled:opacity-50"
                >
                  <Send size={14} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
