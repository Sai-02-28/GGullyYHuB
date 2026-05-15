'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { NotificationBell } from '@/components/ui/NotificationBell';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GlobalSearch } from '@/components/ui/GlobalSearch';

export function AdminTopbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <header className="h-14 flex items-center px-5 gap-4 flex-shrink-0 bg-white"
      style={{ borderBottom: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.06)' }}>
      {/* Search */}
      <div className="flex-1 min-w-0 max-w-md">
        <GlobalSearch placeholder="Search users, manufacturers, enquiries..." />
      </div>

      <div className="flex items-center gap-3 flex-shrink-0 ml-auto">
        <Link href="/" className="hidden sm:flex btn btn-ghost btn-sm" style={{ fontSize: '12px', padding: '6px 12px' }}>View Site</Link>

        {/* Real notification bell */}
        <NotificationBell />

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button onClick={() => setShowMenu(v => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-none transition-all hover:bg-orange-50">
            <div className="w-7 h-7 rounded-none flex items-center justify-center" style={{ background: '#0B1D3A' }}>
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block text-left max-w-[120px] min-w-0">
              <p className="text-[11px] font-black leading-none truncate" style={{ color: '#0B1D3A' }}>{user?.name ?? 'Admin'}</p>
              <p className="text-[10px] mt-1 font-bold uppercase tracking-wider truncate" style={{ color: '#9AA3B5' }}>{user?.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#9AA3B5' }} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-none z-50 overflow-hidden"
              style={{ border: '1px solid #EEF1F6', boxShadow: '0 16px 56px rgba(11,29,58,.2)' }}>
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{user?.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{user?.email}</p>
              </div>
              <div className="p-1">
                <Link href="/admin/settings" onClick={() => setShowMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-none text-sm transition-all hover:bg-orange-50"
                  style={{ color: '#0B1D3A' }}>
                  <Settings className="w-4 h-4" style={{ color: '#F5A623' }} /> Settings
                </Link>
                <button onClick={() => { logout(); router.push('/auth/login'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-none text-sm transition-all hover:bg-red-50"
                  style={{ color: '#DC2626' }}>
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
