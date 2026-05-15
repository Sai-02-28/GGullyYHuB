'use client';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useState } from 'react';
import { useConversations, useConversation } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { MessageSquare, ShoppingBag, ArrowRight } from 'lucide-react';
import { ConversationSidebar } from '@/components/messaging/ConversationSidebar';
import { B2BChat } from '@/components/messaging/B2BChat';
import Link from 'next/link';

export default function BuyerMessagesPage() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const { data: convos = [], isLoading: loadingConvos } = useConversations();
  const { data: activeConvo, isLoading: loadingChat } = useConversation(activeId!);

  if (loadingConvos && !convos.length) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center h-[calc(100vh-180px)]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#F5A623] border-t-transparent animate-spin mx-auto mb-4" />
            <p className="text-sm font-bold text-[#9AA3B5] uppercase tracking-widest">Loading business matrix...</p>
          </div>
        </div>
      </BuyerLayout>
    );
  }

  // Refactored Empty State
  if (convos.length === 0) {
    return (
      <BuyerLayout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] bg-white border border-[#EEF1F6]">
          <div className="w-20 h-20 bg-[#F8F9FC] flex items-center justify-center mb-6">
            <MessageSquare size={40} className="text-[#D8DDE8]" />
          </div>
          <h2 className="text-xl font-black text-[#0B1D3A] mb-2 uppercase tracking-tight">No Business Conversations</h2>
          <p className="text-[#9AA3B5] text-center max-w-md px-6 mb-8 text-sm">
            Conversations begin when you contact suppliers from enquiries or quotations. Submit an RFQ to start receiving quotes and negotiating.
          </p>
          <Link href="/buyer/enquiries">
            <button className="flex items-center gap-2 px-8 py-3 bg-[#0B1D3A] text-[#F5A623] font-black uppercase tracking-widest text-xs hover:bg-[#1A3157] transition-all">
              View My Enquiries <ArrowRight size={16} />
            </button>
          </Link>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="flex h-[calc(100vh-160px)] bg-white border border-[#EEF1F6] overflow-hidden">
        <ConversationSidebar 
          conversations={convos}
          activeId={activeId}
          onSelect={setActiveId}
          currentUser={user}
          search={search}
          setSearch={setSearch}
        />

        <div className="flex-1 bg-[#F8F9FC]">
          {!activeId ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <ShoppingBag size={48} className="text-[#D8DDE8] mb-4 opacity-50" />
              <h3 className="text-sm font-black text-[#0B1D3A] uppercase tracking-widest mb-2">Select a Negotiation Thread</h3>
              <p className="text-xs text-[#9AA3B5] max-w-xs">
                Review your active enquiry discussions and quotation negotiations from the list on the left.
              </p>
            </div>
          ) : loadingChat ? (
            <div className="h-full flex items-center justify-center">
              <div className="shim w-full h-full" />
            </div>
          ) : (
            <B2BChat 
              conversation={activeConvo} 
              currentUser={user} 
            />
          )}
        </div>
      </div>
    </BuyerLayout>
  );
}
