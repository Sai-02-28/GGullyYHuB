'use client';
import { Search, MessageSquare, Package, Clock } from 'lucide-react';
import { format } from 'date-fns';

export const ConversationSidebar = ({ 
  conversations, 
  activeId, 
  onSelect, 
  currentUser,
  search,
  setSearch 
}: { 
  conversations: any[], 
  activeId: string | null, 
  onSelect: (id: string) => void,
  currentUser: any,
  search: string,
  setSearch: (v: string) => void
}) => {
  const getOtherParticipant = (c: any) =>
    c.participants?.find((p: any) => p.userId !== currentUser?.id)?.user;

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const other = getOtherParticipant(c);
    const s = search.toLowerCase();
    return other?.name?.toLowerCase().includes(s) ||
           c.enquiry?.requirement?.toLowerCase().includes(s) ||
           c.enquiry?.enquiryNumber?.toLowerCase().includes(s);
  });

  return (
    <div className="w-80 border-r border-[#EEF1F6] flex flex-col bg-white h-full">
      <div className="p-4 border-b border-[#EEF1F6] bg-[#F8F9FC]">
        <h2 className="text-sm font-black text-[#0B1D3A] uppercase tracking-widest mb-3">Messages</h2>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA3B5]" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            placeholder="Search leads or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D8DDE8] outline-none focus:border-[#F5A623] transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <MessageSquare size={32} className="mx-auto mb-3 text-[#D8DDE8] opacity-50" />
            <p className="text-xs font-bold text-[#9AA3B5] uppercase leading-tight">
              {currentUser.role === 'BUYER' 
                ? 'No negotiations started' 
                : 'No buyer leads yet'}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#9AA3B5]">No matches found</div>
        ) : (
          filtered.map((c) => {
            const other = getOtherParticipant(c);
            const lastMsg = c.messages?.[0];
            const isActive = c.id === activeId;
            const isUnread = c.unreadCount > 0;

            return (
              <button 
                key={c.id} 
                onClick={() => onSelect(c.id)}
                className={`w-full text-left p-4 border-b border-[#F8F9FC] transition-all hover:bg-[#FFF9EE] relative ${
                  isActive ? 'bg-[#FFF9EE] border-l-4 border-l-[#F5A623]' : 'border-l-4 border-l-transparent'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <p className="text-xs font-black text-[#0B1D3A] truncate pr-2 uppercase">
                    {other?.name || 'Unknown User'}
                  </p>
                  <span className="text-[9px] font-bold text-[#9AA3B5] whitespace-nowrap">
                    {lastMsg ? format(new Date(lastMsg.createdAt), 'HH:mm') : ''}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 mb-2">
                  <Package size={10} className="text-[#F5A623]" />
                  <p className="text-[10px] font-bold text-[#5A6680] truncate">
                    {c.enquiry?.requirement}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <p className={`text-[11px] truncate flex-1 pr-2 ${isUnread ? 'font-bold text-[#0B1D3A]' : 'text-[#9AA3B5]'}`}>
                    {lastMsg ? (lastMsg.senderId === currentUser.id ? 'You: ' : '') + lastMsg.content : 'No messages yet'}
                  </p>
                  {isUnread && (
                    <span className="w-2 h-2 bg-[#F5A623] rounded-none animate-pulse" />
                  )}
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase tracking-widest bg-[#EEF1F6] px-1.5 py-0.5 text-[#9AA3B5]">
                    {c.status}
                  </span>
                  {c.quote && (
                    <span className="text-[9px] font-black text-[#D48A0F]">
                      ₹{c.quote.amount.toLocaleString()}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
