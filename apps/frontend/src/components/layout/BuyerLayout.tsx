'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, User, MessageSquare, Search, Shield, Star,
  CreditCard, Truck, BarChart2, HelpCircle, Ticket, FileText, Bell
} from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAuth } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Chatbot } from '@/components/ui/Chatbot';
import { LocationSearch } from '@/components/ui/LocationSearch';

const NAV = [
  { href: '/buyer', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/buyer/enquiries', label: 'My Enquiries', icon: FileText },
  { href: '/buyer/quotes', label: 'Quote Comparison', icon: BarChart2 },
  { href: '/buyer/messages', label: 'Messages', icon: MessageSquare },
  { href: '/buyer/profile', label: 'My Profile', icon: User },
  { href: '/buyer/seller-verification', label: 'Know Your Seller', icon: Search },
  { href: '/buyer/payment-protection', label: 'Payment Protection', icon: Shield },
  { href: '/buyer/shipping', label: 'Ship With GullyHub', icon: Truck },
  { href: '/buyer/tickets', label: 'Support Tickets', icon: Ticket },
  { href: '/buyer/tickets/new', label: 'Raise Ticket', icon: HelpCircle },
];

export function BuyerLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('Bengaluru');

  const buyerName = user?.name || 'Buyer';

  return (
    <div style={{ background: '#F0F4FA', minHeight: '100vh' }}>
      {/* Top bar */}
      <div className="bg-white" style={{ borderBottom: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.06)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="flex items-center gap-4 h-14">
            <Link href="/" className="flex items-center gap-2 flex-shrink-0">
              <img src="/logo.jpg" alt="GullyHub" className="w-8 h-8 rounded-lg" style={{ objectFit: 'contain' }} />
              <span className="font-bold text-sm hidden sm:block" style={{ color: '#0B1D3A' }}>GullyHub</span>
            </Link>
            {/* Search */}
            <div className="flex-1 max-w-xl hidden md:flex">
              <div className="relative w-full flex">
                <LocationSearch value={location} onChange={setLocation} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Enter product / service"
                  style={{ flex: 1, padding: '8px 12px', border: '1.5px solid #EEF1F6', borderRight: 'none', fontSize: '13px', fontFamily: 'inherit', outline: 'none', color: '#0B1D3A' }}
                  onKeyDown={e => e.key === 'Enter' && router.push('/manufacturers')} />
                <button onClick={() => router.push('/manufacturers')}
                  style={{ padding: '8px 16px', background: '#F5A623', border: 'none', borderRadius: '0 8px 8px 0', fontWeight: 700, fontSize: '13px', color: '#0B1D3A', cursor: 'pointer', fontFamily: 'inherit' }}>
                  Search
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <Link href="/rfq" className="btn btn-primary btn-sm hidden sm:flex" style={{ fontSize: '12px', padding: '7px 14px' }}>Post RFQ</Link>
              <NotificationBell />
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center font-black text-white text-sm" style={{ background: '#0B1D3A' }}>
                  {buyerName.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-bold hidden sm:block" style={{ color: '#0B1D3A' }}>{buyerName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px 24px' }}>
        <div className="flex gap-5">
          {/* Sidebar */}
          <aside className="w-52 flex-shrink-0">
            <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.06)', position: 'sticky', top: '80px' }}>
              {/* Profile card */}
              <div className="p-4" style={{ borderBottom: '1px solid #EEF1F6', background: '#0B1D3A' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-base flex-shrink-0" style={{ background: '#F5A623', color: '#0B1D3A' }}>
                    {buyerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm leading-tight">{buyerName}</p>
                    <p className="text-xs font-semibold" style={{ color: '#F5A623' }}>Buyer</p>
                  </div>
                </div>
              </div>
              <nav className="p-2">
                {NAV.map(({ href, label, icon: Icon }) => {
                  const active = path === href || (href !== '/buyer' && path.startsWith(href));
                  return (
                    <Link key={href} href={href}>
                      <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-0.5 transition-all cursor-pointer"
                        style={{ background: active ? '#FFF4DC' : 'transparent', color: active ? '#D48A0F' : '#5A6680', fontWeight: active ? 700 : 500, fontSize: '13px' }}>
                        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: active ? '#F5A623' : '#9AA3B5' }} />
                        <span className="truncate">{label}</span>
                      </div>
                    </Link>
                  );
                })}
                <button onClick={logout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl mt-1 transition-all"
                  style={{ color: '#DC2626', fontSize: '13px', fontWeight: 500 }}>
                  <span>← Logout</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
      <Chatbot />
    </div>
  );
}
