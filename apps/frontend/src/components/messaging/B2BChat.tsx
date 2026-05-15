'use client';
import { useState, useEffect, useRef } from 'react';
import { 
  Send, Package, FileText, User, Clock, AlertCircle, 
  ChevronRight, ArrowLeft, MessageSquare, Download, CheckCircle2, 
  XCircle, Edit3, ShoppingBag, ExternalLink, Info
} from 'lucide-react';
import { useMessages, useSendMessage, useHandleBusinessAction } from '@/hooks/useApi';
import { format } from 'date-fns';

const MSG_TYPE = {
  SYSTEM: 'SYSTEM',
  TEXT: 'TEXT',
  QUOTE_REVISION: 'QUOTE_REVISION',
  QUOTE_ACCEPTANCE: 'QUOTE_ACCEPTANCE',
  QUOTE_REJECTION: 'QUOTE_REJECTION',
  FILE: 'FILE'
};

export const B2BChat = ({ conversation, currentUser }: { conversation: any, currentUser: any }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: messages, isLoading } = useMessages(conversation.id);
  const sendMessageMutation = useSendMessage(conversation.id);
  const actionMutation = useHandleBusinessAction(conversation.id);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate({ content: input.trim() }, {
      onSuccess: () => setInput('')
    });
  };

  const handleAction = (action: string, data?: any) => {
    if (window.confirm(`Are you sure you want to ${action.toLowerCase().replace('_', ' ')}?`)) {
      actionMutation.mutate({ action, data });
    }
  };

  const isSupplier = currentUser.role === 'MANUFACTURER';
  const otherParticipant = conversation.participants.find((p: any) => p.userId !== currentUser.id)?.user;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Business Context Header */}
      <div className="border-b border-[#EEF1F6] p-4 bg-[#F8F9FC]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0B1D3A] text-white flex items-center justify-center font-bold">
              {otherParticipant?.name?.[0].toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1D3A]">{otherParticipant?.name}</h3>
              <p className="text-[10px] font-bold text-[#9AA3B5] uppercase tracking-wider">
                {isSupplier ? 'Buyer Account' : 'Verified Manufacturer'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="badge badge-inprogress flex items-center gap-1 text-[10px] font-black uppercase">
              {conversation.status.replace('_', ' ')}
            </span>
            <p className="text-[10px] text-[#9AA3B5] mt-1 font-bold">Updated {format(new Date(conversation.updatedAt), 'HH:mm')}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-3 bg-white border border-[#EEF1F6]">
          <div className="flex items-start gap-2">
            <Package size={14} className="text-[#F5A623] mt-0.5" />
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase text-[#9AA3B5] tracking-widest">Enquiry Context</p>
              <p className="text-xs font-bold text-[#0B1D3A] truncate">{conversation.enquiry?.requirement}</p>
              <p className="text-[10px] text-[#F5A623] font-bold mt-0.5">#{conversation.enquiry?.enquiryNumber}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 border-l border-[#EEF1F6] pl-3">
            <FileText size={14} className="text-[#3B82F6] mt-0.5" />
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase text-[#9AA3B5] tracking-widest">Active Quotation</p>
              <p className="text-xs font-bold text-[#0B1D3A]">
                {conversation.quote ? `₹${conversation.quote.amount.toLocaleString()}` : 'No quote active'}
              </p>
              <p className="text-[10px] text-[#3B82F6] font-bold mt-0.5">
                {conversation.quote?.status || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-4 bg-white"
        style={{ backgroundImage: 'radial-gradient(#EEF1F6 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-[#9AA3B5] text-sm italic">Loading business thread...</div>
        ) : messages?.map((msg: any) => {
          const isMe = msg.senderId === currentUser.id;
          const isSystem = msg.type === 'SYSTEM';

          if (isSystem) {
            return (
              <div key={msg.id} className="flex justify-center my-4">
                <div className="bg-[#F8F9FC] border border-[#EEF1F6] px-4 py-1.5 text-[10px] font-bold text-[#9AA3B5] uppercase tracking-widest flex items-center gap-2">
                  <Info size={12} /> {msg.content}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`p-3 text-sm leading-relaxed ${
                  isMe 
                    ? 'bg-[#0B1D3A] text-white rounded-none border border-[#0B1D3A]' 
                    : 'bg-[#F8F9FC] text-[#0B1D3A] rounded-none border border-[#EEF1F6]'
                }`}>
                  {msg.content}
                  {msg.type === 'FILE' && (
                    <div className="mt-2 p-2 bg-white/10 border border-white/20 flex items-center gap-2 cursor-pointer">
                      <Download size={14} />
                      <span className="text-xs font-bold">{msg.attachmentName || 'Download File'}</span>
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-[#9AA3B5] mt-1 font-bold uppercase tracking-wider">
                  {format(new Date(msg.createdAt), 'HH:mm')} • {isMe ? 'Sent' : otherParticipant?.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Business Actions & Input */}
      <div className="border-t border-[#EEF1F6] p-4 bg-white">
        <div className="flex flex-wrap gap-2 mb-4">
          {!isSupplier ? (
            <>
              <button 
                onClick={() => handleAction('REQUEST_REVISION', { notes: 'Please review pricing.' })}
                className="btn-action-msg bg-[#EFF6FF] text-[#3B82F6] border-[#3B82F6]/20"
              >
                <Edit3 size={12} /> Request Revision
              </button>
              <button 
                onClick={() => handleAction('ACCEPT_QUOTE')}
                className="btn-action-msg bg-[#ECFDF5] text-[#10B981] border-[#10B981]/20"
              >
                <CheckCircle2 size={12} /> Accept Quote
              </button>
              <button 
                onClick={() => handleAction('REJECT_QUOTE')}
                className="btn-action-msg bg-[#FEF2F2] text-[#EF4444] border-[#EF4444]/20"
              >
                <XCircle size={12} /> Reject Quote
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => {
                  const amount = window.prompt('Enter new quote amount:');
                  if (amount) handleAction('REVISE_QUOTE', { amount });
                }}
                className="btn-action-msg bg-[#FFF7ED] text-[#C2410C] border-[#C2410C]/20"
              >
                <ShoppingBag size={12} /> Revise Pricing
              </button>
              <button 
                onClick={() => handleAction('CLOSE')}
                className="btn-action-msg bg-[#F8F9FC] text-[#9AA3B5] border-[#EEF1F6]"
              >
                <Clock size={12} /> Share Capacity
              </button>
            </>
          )}
        </div>

        <div className="relative flex items-center gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your business inquiry or message..."
            className="flex-1 p-3 text-sm bg-[#F8F9FC] border border-[#EEF1F6] outline-none focus:border-[#F5A623] transition-all"
          />
          <button 
            disabled={sendMessageMutation.isPending}
            onClick={handleSend}
            className="w-12 h-11 bg-[#F5A623] text-[#0B1D3A] flex items-center justify-center transition-all hover:bg-[#0B1D3A] hover:text-white"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      <style jsx>{`
        .btn-action-msg {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: 1px solid;
          transition: all 0.2s;
        }
        .btn-action-msg:hover {
          filter: brightness(0.95);
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
};
