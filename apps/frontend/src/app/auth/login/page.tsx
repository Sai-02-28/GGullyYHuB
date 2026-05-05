'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, getDefaultRoute } from '@/store/auth';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Shield,
  Factory, ShoppingBag, Truck, Settings, ChevronRight, X
} from 'lucide-react';
import Link from 'next/link';

// ── Role selection cards ─────────────────────────────────────────────────────
const ROLES = [
  { id: 'BUYER',        label: 'Buyer',           icon: ShoppingBag, color: '#3B82F6', bg: '#EFF6FF',
    desc: 'Post requirements, compare quotes, find suppliers' },
  { id: 'MANUFACTURER', label: 'Supplier / Manufacturer', icon: Factory, color: '#10B981', bg: '#ECFDF5',
    desc: 'Receive enquiries, submit quotes, grow business' },
  { id: 'LOGISTICS',    label: 'Logistics Partner', icon: Truck,        color: '#00BCD4', bg: '#E0F7FA',
    desc: 'Bid on shipments, manage deliveries, track fleet' },
  { id: 'ADMIN',        label: 'Admin',            icon: Settings,    color: '#F5A623', bg: '#FFF9EE',
    desc: 'Platform administration and oversight' },
];

const DEMO: Record<string, { email: string; password: string }> = {
  BUYER:        { email: 'rohit@techcorp.com',          password: 'password123' },
  MANUFACTURER: { email: 'supplier@precisionmetal.com', password: 'password123' },
  LOGISTICS:    { email: 'ops@delhivery-gh.com',        password: 'password123' },
  ADMIN:        { email: 'admin@gullyhub.com',          password: 'password123' },
};

// ── Step 1: Role selection popup ─────────────────────────────────────────────
function RoleSelectModal({ onSelect }: { onSelect: (role: string) => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(11,29,58,.65)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 520, boxShadow: '0 24px 80px rgba(11,29,58,.4)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#0B1D3A,#1A3157)', padding: '28px 32px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <img src="/logo.jpg" alt="GullyHub" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'contain' }} />
            <div>
              <p style={{ fontWeight: 800, color: '#fff', fontSize: 18 }}>Welcome to GullyHub</p>
              <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 12 }}>India's B2B Manufacturing Marketplace</p>
            </div>
          </div>
          <p style={{ color: 'rgba(255,255,255,.8)', fontSize: 14, fontWeight: 600 }}>
            I am signing in as a...
          </p>
        </div>

        {/* Role Cards */}
        <div style={{ padding: '20px 24px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {ROLES.map(r => {
              const Icon = r.icon;
              return (
                <button key={r.id} onClick={() => onSelect(r.id)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8,
                    padding: 16, borderRadius: 12, border: `1.5px solid ${r.bg}`,
                    background: r.bg, cursor: 'pointer', textAlign: 'left', transition: 'all .15s',
                    fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = r.color; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = r.bg; (e.currentTarget as HTMLElement).style.transform = 'none'; }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(11,29,58,.1)' }}>
                    <Icon size={18} color={r.color} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 13, color: '#0B1D3A', marginBottom: 2 }}>{r.label}</p>
                    <p style={{ fontSize: 11, color: '#9AA3B5', lineHeight: 1.4 }}>{r.desc}</p>
                  </div>
                  <div style={{ alignSelf: 'flex-end', marginTop: 'auto' }}>
                    <ChevronRight size={14} color={r.color} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Step 2: Login form ───────────────────────────────────────────────────────
export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<'role' | 'login'>('role');
  const [selectedRole, setSelectedRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successRole, setSuccessRole] = useState('');

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    // Pre-fill demo credentials
    const demo = DEMO[role];
    if (demo) { setEmail(demo.email); setPassword(demo.password); }
    setStep('login');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      setSuccessRole(user.role);
      setShowSuccess(true);
      setTimeout(() => router.replace(getDefaultRoute(user.role)), 1800);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Invalid email or password');
    } finally { setLoading(false); }
  };

  const roleInfo = ROLES.find(r => r.id === selectedRole);
  const RoleIcon = roleInfo?.icon ?? ShoppingBag;

  const PORTAL_LABEL: Record<string, string> = {
    BUYER: 'Buyer Dashboard', MANUFACTURER: 'Supplier Portal',
    LOGISTICS: 'Logistics Portal', ADMIN: 'Admin Panel',
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#F0F4FA' }}>
      {/* Step 1: Role selection modal */}
      {step === 'role' && <RoleSelectModal onSelect={handleRoleSelect} />}

      {/* Success popup */}
      {showSuccess && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,29,58,.5)' }}>
          <div style={{ background: '#fff', borderRadius: 20, padding: 40, textAlign: 'center', boxShadow: '0 20px 60px rgba(11,29,58,.3)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#EDFAF4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 style={{ width: 36, height: 36, color: '#10B981' }} />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0B1D3A', marginBottom: 8 }}>Login Successful! 🎉</h2>
            <p style={{ fontSize: 13, color: '#9AA3B5' }}>
              Redirecting to {PORTAL_LABEL[successRole] || 'Dashboard'}...
            </p>
          </div>
        </div>
      )}

      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0B1D3A 0%,#1A3157 60%,#243B55 100%)' }}>
        <div className="relative z-10">
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 48 }}>
            <img src="/logo.jpg" alt="GullyHub" style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'contain' }} />
            <div>
              <p style={{ fontWeight: 800, color: '#fff', fontSize: 18 }}>GullyHub</p>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#F5A623' }}>Manufacturing Marketplace</p>
            </div>
          </Link>
          <h2 style={{ fontSize: 36, fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: 16 }}>
            India's Most Trusted<br />
            <span style={{ color: '#F5A623' }}>B2B Manufacturing</span><br />
            Platform
          </h2>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,.6)', lineHeight: 1.7, marginBottom: 32 }}>
            5,000+ verified manufacturers. Get quotes within 24 hours. Trusted by 2M+ buyers.
          </p>
          {ROLES.slice(0, 3).map(r => {
            const Icon = r.icon;
            return (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)', marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: r.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={16} color={r.color} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>{r.label}</p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,.45)' }}>{r.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right panel – login form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          {/* Mobile logo */}
          <div className="lg:hidden" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <img src="/logo.jpg" alt="GullyHub" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'contain' }} />
            <span style={{ fontWeight: 800, fontSize: 18, color: '#0B1D3A' }}>GullyHub</span>
          </div>

          <div style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 8px 32px rgba(11,29,58,.12)' }}>
            {/* Role badge + change */}
            {roleInfo && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: roleInfo.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <RoleIcon size={15} color={roleInfo.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#0B1D3A' }}>Signing in as {roleInfo.label}</p>
                </div>
                <button onClick={() => setStep('role')} style={{ fontSize: 11, fontWeight: 700, color: '#F5A623', background: 'none', border: 'none', cursor: 'pointer' }}>
                  Change
                </button>
              </div>
            )}

            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0B1D3A', marginBottom: 4 }}>Sign In</h1>
            <p style={{ fontSize: 13, color: '#9AA3B5', marginBottom: 24 }}>Enter your credentials to continue</p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label className="lbl" style={{ display: 'block', marginBottom: 6 }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9AA3B5', pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="inp inp-icon" placeholder="you@example.com" required />
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label className="lbl" style={{ display: 'block', marginBottom: 6 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9AA3B5', pointerEvents: 'none' }} />
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                    className="inp inp-icon" style={{ paddingRight: 40 }} placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9AA3B5' }}>
                    {showPw ? <EyeOff style={{ width: 15, height: 15 }} /> : <Eye style={{ width: 15, height: 15 }} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 13, marginBottom: 16 }}>
                  <Shield style={{ width: 14, height: 14, flexShrink: 0 }} />{error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{ padding: 13, fontSize: 15 }}>
                {loading ? (
                  <>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(11,29,58,.2)', borderTopColor: '#0B1D3A', animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                    Signing in...
                  </>
                ) : (
                  <>Sign In <ArrowRight style={{ width: 16, height: 16 }} /></>
                )}
              </button>
            </form>

            {/* Demo note */}
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #EEF1F6' }}>
              <p style={{ fontSize: 11, color: '#9AA3B5', textAlign: 'center' }}>
                Demo credentials pre-filled · Password: <code style={{ color: '#F5A623', fontWeight: 700 }}>password123</code>
              </p>
            </div>
          </div>

          <p style={{ textAlign:'center', marginTop:12, fontSize:12 }}>
          <Link href="/logistics-register" style={{ color:'#00BCD4', fontWeight:700, textDecoration:'none' }}>🚚 Register as Logistics Partner</Link>
          {' · '}
          <Link href="/profile" style={{ color:'#10B981', fontWeight:700, textDecoration:'none' }}>🏭 Register as Supplier</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 4, fontSize: 12 }}>
            <Link href="/" style={{ color: '#F5A623', fontWeight: 700, textDecoration: 'none' }}>← Back to GullyHub</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
