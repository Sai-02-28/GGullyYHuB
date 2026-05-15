'use client';
import { useState, useRef, useEffect } from 'react';
import { Bell, X, Check, CheckCheck, ExternalLink } from 'lucide-react';
import { useNotifications, useUnreadCount, useMarkReadNotification, useMarkAllRead } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { format } from 'date-fns';
import Link from 'next/link';

const typeColors: Record<string, string> = {
  APPROVAL: '#2ECC71', REJECTION: '#E91E63', ENQUIRY: '#F5A623',
  SYSTEM: '#00BCD4', DEFAULT: '#0B1D3A',
};

export function NotificationBell({ light = false }: { light?: boolean }) {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data: countData } = useUnreadCount(isAuthenticated);
  const { data: notifs = [], isLoading } = useNotifications(isAuthenticated && open);
  const markRead = useMarkReadNotification();
  const markAll = useMarkAllRead();

  const count = countData?.count ?? 0;

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Guest user view - show inactive bell as per enterprise requirement
  if (!isAuthenticated) {
    return (
      <button
        className="p-2 rounded-none opacity-50 cursor-default"
        style={{ color: light ? 'rgba(255,255,255,.7)' : '#5A6680' }}
        title="Notifications (Login required)"
      >
        <Bell className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-2 rounded-none transition-all hover:scale-110"
        style={{ color: light ? 'rgba(255,255,255,.7)' : '#5A6680', background: light ? 'rgba(255,255,255,.1)' : 'transparent' }}
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-none flex items-center justify-center text-xs font-black text-white px-1 animate-pulse"
            style={{ background: '#E91E63', boxShadow: '0 0 8px rgba(233,30,99,.6)', fontSize: '10px' }}>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-none overflow-hidden z-[200]"
          style={{ border: '1px solid #EEF1F6', boxShadow: '0 20px 60px rgba(11,29,58,.2)' }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid #EEF1F6', background: '#F8F9FC' }}>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" style={{ color: '#F5A623' }} />
              <span className="font-bold text-sm" style={{ color: '#0B1D3A' }}>
                Notifications {count > 0 && <span className="text-xs px-1.5 py-0.5 rounded-none ml-1" style={{ background: '#F5A623', color: '#0B1D3A' }}>{count}</span>}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {count > 0 && (
                <button onClick={() => markAll.mutate()} title="Mark all read"
                  className="p-1.5 rounded-none text-xs font-semibold transition-all hover:bg-orange-50 flex items-center gap-1"
                  style={{ color: '#F5A623' }}>
                  <CheckCheck className="w-3.5 h-3.5" /> All
                </button>
              )}
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-none hover:bg-gray-100 transition-all">
                <X className="w-3.5 h-3.5" style={{ color: '#9AA3B5' }} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="p-6 text-center">
                <div className="w-6 h-6 rounded-none animate-spin mx-auto" style={{ border: '2px solid #EEF1F6', borderTopColor: '#F5A623' }} />
              </div>
            ) : (notifs as any[]).length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" style={{ color: '#9AA3B5' }} />
                <p className="text-sm font-medium" style={{ color: '#9AA3B5' }}>No notifications yet</p>
              </div>
            ) : (notifs as any[]).map((n: any) => (
              <div key={n.id}
                className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-all hover:bg-orange-50"
                style={{ borderBottom: '1px solid #EEF1F6', background: n.read ? undefined : '#FFFDF5', opacity: n.read ? .7 : 1 }}
                onClick={() => { if (!n.read) markRead.mutate(n.id); }}>
                <div className="w-8 h-8 rounded-none flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${typeColors[n.type] || typeColors.DEFAULT}15` }}>
                  <Bell className="w-4 h-4" style={{ color: typeColors[n.type] || typeColors.DEFAULT }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight" style={{ color: '#0B1D3A' }}>{n.title}</p>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#9AA3B5' }}>{n.message}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: '#D8DDE8' }}>{n.createdAt ? format(new Date(n.createdAt), 'MMM d, h:mm a') : '—'}</p>
                </div>
                {!n.read && (
                  <div className="w-2 h-2 rounded-none flex-shrink-0 mt-1.5 animate-pulse" style={{ background: '#F5A623' }} />
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5" style={{ borderTop: '1px solid #EEF1F6', background: '#F8F9FC' }}>
            <Link href="/notifications" onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1 text-xs font-bold transition-colors hover:underline" style={{ color: '#F5A623' }}>
              View All Notifications <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
