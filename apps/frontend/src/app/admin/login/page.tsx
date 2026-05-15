'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Shield, Settings
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('admin@gullyhub.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); 
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'ADMIN') {
        throw new Error('Unauthorized. Admin access only.');
      }
      setShowSuccess(true);
      setTimeout(() => {
        router.replace('/admin/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Invalid admin credentials');
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0B1D3A' }}>
      {/* Success popup */}
      {showSuccess && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,29,58,.8)', backdropFilter: 'blur(8px)' }}>
          <div style={{ background: '#fff', borderRadius: 0, padding: 48, textAlign: 'center', boxShadow: '0 24px 80px rgba(0,0,0,.5)', maxWidth: 400, margin: '0 auto' }}>
            <div style={{ width: 72, height: 72, borderRadius: 0, background: '#EDFAF4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <CheckCircle2 style={{ width: 40, height: 40, color: '#10B981' }} />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 900, color: '#0B1D3A', marginBottom: 12 }}>Access Granted</h2>
            <p style={{ fontSize: 14, color: '#9AA3B5', fontWeight: 600 }}>
              Redirecting to Admin Control Center...
            </p>
          </div>
        </div>
      )}

      <div style={{ width: '100%', maxWidth: 420, padding: 24 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link href="/" style={{ display: 'inline-flex', marginBottom: 24 }}>
            <Logo size={48} light />
          </Link>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>Admin Portal</h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,.5)', marginTop: 8 }}>Authorized personnel only</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 0, padding: 40, boxShadow: '0 32px 64px rgba(0,0,0,.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, padding: '12px 16px', background: '#FFF9EE', border: '1px solid #F5A623' }}>
            <Settings size={20} color="#F5A623" />
            <span style={{ fontSize: 13, fontWeight: 800, color: '#0B1D3A' }}>Administrator Login</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#0B1D3A', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.05em' }}>Admin Email</label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9AA3B5' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="inp" style={{ paddingLeft: 44, background: '#F8F9FC' }} placeholder="admin@gullyhub.com" required />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#0B1D3A', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.05em' }}>Secret Password</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9AA3B5' }} />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  className="inp" style={{ paddingLeft: 44, paddingRight: 44, background: '#F8F9FC' }} placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9AA3B5' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#FEF2F2', border: '1px solid #DC2626', color: '#DC2626', fontSize: 13, fontWeight: 700, marginBottom: 24 }}>
                <Shield size={16} />{error}
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full py-4 bg-[#0B1D3A] text-[#F5A623] font-black text-base transition-all hover:bg-[#152a4a] flex items-center justify-center gap-3">
              {loading ? 'Authenticating...' : <>{'Enter Dashboard'} <ArrowRight size={18} /></>}
            </button>
          </form>
        </div>

        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <Link href="/" style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.4)', textDecoration: 'none' }}>
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
