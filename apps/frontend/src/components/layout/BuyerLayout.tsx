'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, User, MessageSquare, Shield,
  Truck, Ticket, FileText, BarChart2, Search
} from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAuth } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/Logo';
import { GlobalSearch } from '@/components/ui/GlobalSearch';

const NAV = [
  { href: '/buyer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/buyer/enquiries', label: 'My Enquiries', icon: FileText },
  { href: '/buyer/quotes', label: 'Quote Comparison', icon: BarChart2 },
  { href: '/buyer/messages', label: 'Messages', icon: MessageSquare },
  { href: '/buyer/profile', label: 'My Profile', icon: User },
  { href: '/buyer/seller-verification', label: 'Know Your Seller', icon: Search },
  { href: '/buyer/payment-protection', label: 'Payment Protection', icon: Shield },
  { href: '/buyer/shipping', label: 'Ship With GullyHub', icon: Truck },
  { href: '/buyer/tickets', label: 'Raise Ticket', icon: Ticket },
];

export function BuyerLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  const buyerName = user?.name || 'Buyer';

  return (
    <div className="flex min-h-screen" style={{ background: '#F0F4FA' }}>
      {/* Sidebar */}
      <aside className="w-64 fixed inset-y-0 left-0 bg-[#0B1D3A] flex flex-col z-50">
        {/* Sidebar Logo */}
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link href="/" title="Back to GullyHub Home">
            <Logo size={32} light />
          </Link>
        </div>

        {/* Sidebar Profile Info (Removing duplication from Topbar) */}
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none flex items-center justify-center font-black text-[#0B1D3A] text-base flex-shrink-0" style={{ background: '#F5A623' }}>
              {buyerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">{buyerName}</p>
              <p className="text-xs font-semibold" style={{ color: '#F5A623' }}>Buyer Account</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-2 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path === href || (href !== '/buyer' && path.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div className="flex items-center gap-3 px-4 py-3 rounded-none mb-1 transition-all cursor-pointer group"
                  style={{ background: active ? 'rgba(245,166,35,.1)' : 'transparent', color: active ? '#F5A623' : 'rgba(255,255,255,.6)' }}>
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: active ? '#F5A623' : 'rgba(255,255,255,.4)' }} />
                  <span className="text-sm font-bold">{label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link href="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-none transition-all hover:bg-white/5"
            style={{ color: 'rgba(255,255,255,.6)', fontSize: '13px', fontWeight: 700 }}>
            <span>← Back to Marketplace</span>
          </Link>
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-none transition-all hover:bg-red-500/10"
            style={{ color: '#F87171', fontSize: '13px', fontWeight: 700 }}>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white sticky top-0 z-40" style={{ borderBottom: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.04)' }}>
          <div className="flex items-center justify-between px-8 h-full gap-4">
            {/* Search */}
            <div className="flex-1 min-w-0 max-w-xl">
              <GlobalSearch placeholder="Search products, suppliers, services..." />
            </div>

            <div className="flex items-center gap-4 flex-shrink-0">
              <Link href="/rfq" className="btn btn-primary btn-sm whitespace-nowrap">Post RFQ</Link>
              <NotificationBell />
            </div>
          </div>
        </header>

        <main className="p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
