'use client';
import Link from 'next/link';
import { Bell, ArrowLeft, CheckCheck } from 'lucide-react';
import { useNotifications, useMarkReadNotification, useMarkAllRead } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const typeColors: Record<string, string> = { APPROVAL: '#2ECC71', REJECTION: '#E91E63', ENQUIRY: '#F5A623', SYSTEM: '#00BCD4' };

export default function NotificationsPage() {
  const { isAuthenticated } = useAuth();
  const { data: notifs = [], isLoading } = useNotifications(isAuthenticated);
  const markRead = useMarkReadNotification();
  const markAll = useMarkAllRead();
  const unread = (notifs as any[]).filter((n: any) => !n.read).length;

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      <div style={{ background: '#0B1D3A', padding: '48px 0 32px' }}>
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:text-orange-400 transition-colors font-medium" style={{ color: 'rgba(255,255,255,.6)' }}>
            <ArrowLeft className="w-4 h-4" />Back
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-white mb-1">Notifications</h1>
              <p style={{ color: 'rgba(255,255,255,.5)' }}>{unread} unread notification{unread !== 1 ? 's' : ''}</p>
            </div>
            {unread > 0 && (
              <button onClick={() => markAll.mutate()} className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(245,166,35,.5)', color: '#F5A623' }}>
                <CheckCheck className="w-4 h-4" />Mark All Read
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-2xl mx-auto">
        {isLoading ? (
          Array(5).fill(0).map((_,i) => (
            <div key={i} className="bg-white rounded-none p-4 mb-3" style={{ border: '1px solid #EEF1F6' }}>
              <div className="shim h-4 w-2/3 mb-2" /><div className="shim h-3 w-full" />
            </div>
          ))
        ) : (notifs as any[]).length === 0 ? (
          <div className="bg-white rounded-none p-16 text-center" style={{ border: '1px solid #EEF1F6' }}>
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: '#9AA3B5' }} />
            <p className="font-bold text-lg mb-1" style={{ color: '#0B1D3A' }}>No notifications yet</p>
            <p className="text-sm" style={{ color: '#9AA3B5' }}>You'll see notifications about enquiries, approvals, and updates here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {(notifs as any[]).map((n: any) => (
              <div key={n.id}
                className="bg-white rounded-none p-4 cursor-pointer transition-all hover:border-orange-300"
                style={{ border: `1px solid ${n.read ? '#EEF1F6' : '#FECD6A'}`, background: n.read ? 'white' : '#FFFDF5' }}
                onClick={() => { if (!n.read) markRead.mutate(n.id); }}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-none flex items-center justify-center flex-shrink-0"
                    style={{ background: `${typeColors[n.type] || '#0B1D3A'}15` }}>
                    <Bell className="w-4 h-4" style={{ color: typeColors[n.type] || '#0B1D3A' }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{n.title}</p>
                      {!n.read && <div className="w-2 h-2 rounded-none flex-shrink-0 mt-1.5" style={{ background: '#F5A623' }} />}
                    </div>
                    <p className="text-sm mt-1 leading-relaxed" style={{ color: '#5A6680' }}>{n.message}</p>
                    <p className="text-xs mt-2 font-medium" style={{ color: '#9AA3B5' }}>{safeFormat(n.createdAt, 'MMM d, yyyy h:mm a')}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
