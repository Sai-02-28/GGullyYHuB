'use client';
import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { NotificationBell } from '@/components/ui/NotificationBell';
import Link from 'next/link';

export function AdminTopbar() {
  const { user, logout } = useAuth();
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
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
        <input placeholder="Search manufacturers, enquiries..." className="inp pl-10 text-sm w-full"
          style={{ background: '#F8F9FC', borderColor: '#EEF1F6' }} />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <Link href="/" className="hidden sm:flex btn btn-ghost btn-sm" style={{ fontSize: '12px', padding: '6px 12px' }}>View Site</Link>

        {/* Real notification bell */}
        <NotificationBell />

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button onClick={() => setShowMenu(v => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all hover:bg-orange-50">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#0B1D3A' }}>
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold leading-none" style={{ color: '#0B1D3A' }}>{user?.name ?? 'Admin'}</p>
              <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{user?.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5" style={{ color: '#9AA3B5' }} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl z-50 overflow-hidden"
              style={{ border: '1px solid #EEF1F6', boxShadow: '0 16px 56px rgba(11,29,58,.2)' }}>
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{user?.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{user?.email}</p>
              </div>
              <div className="p-1">
                <Link href="/admin/settings" onClick={() => setShowMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all hover:bg-orange-50"
                  style={{ color: '#0B1D3A' }}>
                  <Settings className="w-4 h-4" style={{ color: '#F5A623' }} /> Settings
                </Link>
                <button onClick={logout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all hover:bg-red-50"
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
