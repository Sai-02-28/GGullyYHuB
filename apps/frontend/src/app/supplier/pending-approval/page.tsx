'use client';
import { useAuth } from '@/store/auth';
import { Logo } from '@/components/ui/Logo';
import { Clock, ShieldCheck, Mail, ArrowLeft, Factory } from 'lucide-react';
import Link from 'next/link';

const NAV_BG = '#0B1D3A';
const ACCENT = '#F5A623';

export default function SupplierPendingPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#F8F9FC' }}>
      <div style={{ maxWidth: 500, width: '100%', background: '#fff', border: '1px solid #EEF1F6', boxShadow: '0 20px 60px rgba(11,29,58,.05)', padding: '48px 40px', textAlign: 'center' }}>
        <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'center' }}>
          <Logo size="xl" />
        </div>

        <div style={{ 
          width: 80, height: 80, background: '#FFF7ED', borderRadius: '50%', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          margin: '0 auto 24px', position: 'relative'
        }}>
          <Clock size={40} color={ACCENT} />
          <div style={{ position: 'absolute', bottom: 0, right: 0, background: '#fff', borderRadius: '50%', padding: 4 }}>
            <ShieldCheck size={20} color="#10B981" />
          </div>
        </div>

        <h1 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          PENDING APPROVAL
        </h1>
        
        <p style={{ fontSize: 15, color: '#64748B', lineHeight: 1.6, marginBottom: 32 }}>
          Hello <span style={{ fontWeight: 700, color: NAV_BG }}>{user?.name}</span>, your manufacturer profile is currently being verified by our admin team.
        </p>

        <div style={{ background: '#F8F9FC', padding: 24, borderRadius: 0, border: '1px solid #EEF1F6', marginBottom: 32, textAlign: 'left' }}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div style={{ width: 32, height: 32, background: '#fff', border: '1px solid #EEF1F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Factory size={16} color={NAV_BG} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase' }}>Manufacturer Portal</p>
              <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>Your access will be granted once verification is complete.</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ width: 32, height: 32, background: '#fff', border: '1px solid #EEF1F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Mail size={16} color={NAV_BG} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase' }}>Notification</p>
              <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>You will receive an email at <span style={{ fontWeight: 600 }}>{user?.email}</span> once approved.</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Link href="/" style={{ 
            padding: '14px', background: NAV_BG, color: '#fff', fontSize: 12, fontWeight: 900, 
            textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            textTransform: 'uppercase', letterSpacing: '0.1em'
          }}>
            <ArrowLeft size={16} /> BACK TO HOME
          </Link>
          <button 
            onClick={() => logout()}
            style={{ 
              padding: '14px', background: 'none', border: '1px solid #EEF1F6', color: '#64748B', 
              fontSize: 12, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em'
            }}
          >
            SIGN OUT
          </button>
        </div>
      </div>
    </div>
  );
}
