'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, getDefaultRoute } from '@/store/auth';
import { useSearchParams } from 'next/navigation';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Shield,
  Factory, ShoppingBag, Truck, Settings, ChevronRight, X, Zap
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const ROLES = [
  { id: 'BUYER',        label: 'Buyer',           icon: ShoppingBag, color: '#3B82F6', bg: '#EFF6FF',
    desc: 'Post requirements, compare quotes, find suppliers' },
  { id: 'MANUFACTURER', label: 'Supplier / Manufacturer', icon: Factory, color: '#10B981', bg: '#ECFDF5',
    desc: 'Receive enquiries, submit quotes, grow business' },
  { id: 'LOGISTICS',    label: 'Logistics Partner', icon: Truck,        color: '#00BCD4', bg: '#E0F7FA', 
    desc: 'Bid on shipments, manage deliveries, track fleet' },
  { id: 'ADMIN',        label: 'Platform Admin',  icon: Settings,     color: NAV_BG, bg: '#F0F4F8',
    desc: 'Manage platform users, approvals, and system health' },
];

function LoginContent() {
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
  const [successName, setSuccessName] = useState('');
  const searchParams = useSearchParams();

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    if (role === 'ADMIN') {
      setEmail('admin@gullyhub.com');
      setPassword('password123');
    } else {
      setEmail('');
      setPassword('');
    }
    setStep('login');
  };

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ROLES.find(r => r.id === roleParam)) {
      handleRoleSelect(roleParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      setSuccessRole(user.role);
      setSuccessName(user.name || email.split('@')[0]);
      setShowSuccess(true);
      setTimeout(() => {
        router.replace(getDefaultRoute(user));
      }, 1800);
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
    <div className="min-h-screen flex" style={{ background: '#F8F9FC' }}>
      {/* Login Success Popup */}
      {showSuccess && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,29,58,.85)', backdropFilter: 'blur(12px)', animation: 'fadeInBg .3s ease' }}>
          <div style={{
            background: SURFACE, width: 400, overflow: 'hidden',
            boxShadow: '0 40px 100px rgba(11,29,58,.5)',
            animation: 'popIn .4s cubic-bezier(.34,1.56,.64,1)',
          }}>
            <div style={{
              background: NAV_BG, padding: '40px 32px', textAlign: 'center', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
              <div style={{ margin: '0 auto 24px', animation: 'checkPop .5s .2s both cubic-bezier(.34,1.56,.64,1)' }}>
                <Logo size="xl" light />
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: SURFACE, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                ACCESS GRANTED
              </h2>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,.6)', fontWeight: 700, textTransform: 'uppercase' }}>
                WELCOME BACK, {successName.toUpperCase()}
              </p>
            </div>
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: MUTED, marginBottom: 20, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                INITIALIZING {PORTAL_LABEL[successRole]?.toUpperCase()} ENVIORNMENT
              </p>
              <div style={{ height: 2, background: BORDER, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: ACCENT,
                  animation: 'progressFill 1.8s ease-in-out forwards',
                }} />
              </div>
            </div>
          </div>
          <style>{`
            @keyframes fadeInBg { from{opacity:0} to{opacity:1} }
            @keyframes popIn { from{opacity:0;transform:scale(.85) translateY(20px)} to{opacity:1;transform:scale(1) translateY(0)} }
            @keyframes checkPop { from{opacity:0;transform:scale(0)} to{opacity:1;transform:scale(1)} }
            @keyframes progressFill { from{width:0%} to{width:100%} }
          `}</style>
        </div>
      )}

      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-16 relative overflow-hidden"
        style={{ background: NAV_BG }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '10%', left: '5%', width: '150%', height: '150%', border: '1px solid #fff', transform: 'rotate(15deg)' }} />
          <div style={{ position: 'absolute', top: '20%', left: '15%', width: '150%', height: '150%', border: '1px solid #fff', transform: 'rotate(15deg)' }} />
        </div>
        
        <div className="relative z-10">
          <Link href="/" style={{ display: 'inline-flex', marginBottom: 64 }}>
            <Logo size="xl" light />
          </Link>
          <h2 style={{ fontSize: 48, fontWeight: 900, color: SURFACE, lineHeight: 1.1, marginBottom: 24, letterSpacing: '-0.02em' }}>
            INDUSTRIAL<br />
            <span style={{ color: ACCENT }}>SUPPLY CHAIN</span><br />
            CONTROL.
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,.5)', lineHeight: 1.6, marginBottom: 48, maxWidth: 400 }}>
            Unified access to India's most advanced manufacturing marketplace. High-velocity procurement, logistics, and partner management.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {ROLES.slice(0, 3).map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.05)' }}>
                <div style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <r.icon size={18} color={r.color} />
                </div>
                <div>
                  <p style={{ fontWeight: 900, fontSize: 11, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>{r.label}</p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,.4)', margin: 0 }}>{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="relative z-10">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 8, height: 8, background: ACCENT, borderRadius: '50%' }} />
            <p style={{ fontSize: 10, fontWeight: 900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.2em' }}>SYSTEMS ONLINE // v2.4.0</p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          {/* Mobile logo */}
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: 40 }}>
            <Link href="/">
              <Logo size="xl" />
            </Link>
          </div>

          {/* ── STEP 1: Role Selection ── */}
          {step === 'role' && (
            <div style={{ background: SURFACE, padding: '48px 40px', border: `1px solid ${BORDER}`, boxShadow: '0 20px 60px rgba(11,29,58,.05)' }}>
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <h1 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>AUTHENTICATION</h1>
                <p style={{ fontSize: 13, color: MUTED, fontWeight: 700 }}>SELECT YOUR PORTAL ACCESS POINT</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
                {ROLES.map(r => (
                  <button
                    key={r.id}
                    onClick={() => handleRoleSelect(r.id)}
                    className="group"
                    style={{
                      padding: '24px 20px', background: SURFACE, border: `1px solid ${BORDER}`,
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', position: 'relative',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = r.color;
                      e.currentTarget.style.background = `${r.color}05`;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = BORDER;
                      e.currentTarget.style.background = SURFACE;
                    }}
                  >
                    <div style={{ width: 40, height: 40, background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                      <r.icon size={20} color={r.color} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{r.label}</div>
                    <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.4, fontWeight: 600 }}>{r.desc.substring(0, 45)}...</div>
                    <ChevronRight size={14} color={r.color} style={{ position: 'absolute', bottom: 16, right: 16, opacity: 0.3 }} />
                  </button>
                ))}
              </div>

              <div style={{ paddingTop: 32, borderTop: `1px solid ${BORDER}`, textAlign: 'center' }}>
                <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>NEW PARTNER REGISTRATION</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
                  <Link href="/join/buyer" style={{ fontSize: 11, color: '#3B82F6', fontWeight: 900, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }} className="hover:underline">
                    <ShoppingBag size={14} /> BUYER
                  </Link>
                  <Link href="/logistics/register" style={{ fontSize: 11, color: '#00BCD4', fontWeight: 900, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }} className="hover:underline">
                    <Truck size={14} /> LOGISTICS
                  </Link>
                  <Link href="/profile" style={{ fontSize: 11, color: '#10B981', fontWeight: 900, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }} className="hover:underline">
                    <Factory size={14} /> SUPPLIER
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 2: Email/Password Form ── */}
          {step === 'login' && (
            <div style={{ background: SURFACE, padding: '48px 40px', border: `1px solid ${BORDER}`, boxShadow: '0 20px 60px rgba(11,29,58,.05)' }}>
              {/* Tactical Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>SIGN IN</h1>
                  <p style={{ fontSize: 11, color: MUTED, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>
                    PORTAL: {roleInfo?.label.toUpperCase()}
                  </p>
                </div>
                <button 
                  onClick={() => { setStep('role'); setError(''); }}
                  style={{ background: '#F8F9FC', border: `1px solid ${BORDER}`, padding: '8px', cursor: 'pointer', color: NAV_BG }}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>OPERATOR IDENTITY</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      type="email" value={email} onChange={e => setEmail(e.target.value)}
                      style={{ width: '100%', padding: '14px 20px 14px 48px', border: `1px solid ${BORDER}`, fontSize: 14, fontWeight: 700, color: NAV_BG }}
                      placeholder="OPERATOR EMAIL" required 
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>ACCESS CODE</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                      style={{ width: '100%', padding: '14px 20px 14px 48px', border: `1px solid ${BORDER}`, fontSize: 14, fontWeight: 700, color: NAV_BG }}
                      placeholder="SECRET KEY" required 
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: MUTED }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: '#FEF2F2', border: `1px solid #FECACA`, color: '#DC2626', fontSize: 12, fontWeight: 800, marginBottom: 24, textTransform: 'uppercase' }}>
                    <Shield size={16} /> {error}
                  </div>
                )}

                <button 
                  type="submit" disabled={loading} 
                  style={{ 
                    width: '100%', padding: '16px', background: NAV_BG, color: SURFACE, 
                    fontSize: 13, fontWeight: 900, border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    textTransform: 'uppercase', letterSpacing: '0.1em', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1A3157'}
                  onMouseLeave={e => e.currentTarget.style.background = NAV_BG}
                >
                  {loading ? 'INITIALIZING...' : (
                    <>AUTHORIZE ACCESS <ArrowRight size={16} color={ACCENT} /></>
                  )}
                </button>
              </form>

              <div style={{ marginTop: 32, paddingTop: 24, borderTop: `1px solid ${BORDER}`, textAlign: 'center' }}>
                <button onClick={() => { setStep('role'); setError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase' }} className="hover:text-[#0B1D3A]">
                  ← CHANGE PORTAL
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<BrandedLoader message="INITIALIZING AUTH MATRIX..." />}>
      <LoginContent />
    </Suspense>
  );
}
