'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  MapPin, ChevronDown, HelpCircle, X, Menu
} from 'lucide-react';
import { GlobalSearch } from '@/components/ui/GlobalSearch';
import { useAuth } from '@/store/auth';
import { useLocation } from '@/store/location';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { Logo } from '@/components/ui/Logo';

/* ─── Help Dropdown ─────────────────────────────────────────────────────────── */
function HelpDropdown({ onClose, onAction }: { onClose: () => void, onAction: (type: string) => void }) {
  const router = useRouter();
  return (
    <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: '-60px', background: 'white', border: '1px solid #EEF1F6', borderRadius: 0, boxShadow: '0 20px 60px rgba(11,29,58,.18)', width: '300px', zIndex: 300, animation: 'dropIn .2s ease', overflow: 'hidden' }}>
      <div className="px-4 pb-3 pt-3" style={{ borderBottom: '1px solid #EEF1F6', background: '#F8F9FC' }}>
        <p className="text-[10px] font-black uppercase tracking-wider mb-2" style={{ color: '#9AA3B5' }}>Find Answers to Your Queries</p>
        <div className="flex gap-2">
          <button onClick={() => { router.push('/help?type=buying'); onClose(); }} className="flex-1 py-1.5 px-3 rounded-none text-xs font-bold transition-all hover:opacity-90" style={{ background: '#F5A623', color: '#0B1D3A' }}>For Buying</button>
          <button onClick={() => { router.push('/help?type=selling'); onClose(); }} className="flex-1 py-1.5 px-3 rounded-none text-xs font-bold border transition-all hover:bg-gray-50" style={{ color: '#0B1D3A', borderColor: '#EEF1F6' }}>For Selling</button>
        </div>
      </div>
      {[
        { label: 'Share Feedback', action: () => onAction('feedback') },
        { label: 'Raise a Complaint', action: () => onAction('complaint') },
        { label: 'Email Us', action: () => window.open('mailto:hello@gullysales.com') },
        { label: 'Call Us', action: () => onAction('phone') },
      ].map(item => (
        <button key={item.label} onClick={() => { item.action(); onClose(); }}
          className="w-full flex items-center px-4 py-2.5 text-left text-xs font-bold transition-colors hover:bg-orange-50"
          style={{ borderBottom: '1px solid #EEF1F6', color: '#0B1D3A' }}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* ─── Feedback / Complaint Modal ────────────────────────────────────────────── */
function ActionModal({ type, onClose }: { type: string; onClose: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,29,58,.55)' }}
      onClick={onClose}>
      <div style={{ background: 'white', borderRadius: 0, padding: '32px', maxWidth: '460px', width: '90%', boxShadow: '0 24px 80px rgba(0,0,0,.25)' }}
        onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-black mb-1" style={{ color: '#0B1D3A' }}>{type === 'feedback' ? 'Share Feedback' : 'Raise a Complaint'}</h2>
        <p className="text-xs mb-5" style={{ color: '#9AA3B5' }}>{type === 'feedback' ? 'Tell us what you think about GullyHub' : 'Report an issue with a supplier or order'}</p>
        <textarea className="inp inp-area w-full mb-4" rows={4} placeholder={type === 'feedback' ? 'Your feedback...' : 'Describe the issue...'} />
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold rounded-none border border-gray-200 hover:bg-gray-50 transition-colors" style={{ color: '#0B1D3A' }}>Cancel</button>
          <button onClick={onClose} className="px-5 py-2 text-xs font-bold rounded-none text-white transition-colors" style={{ background: '#F5A623' }}>Submit</button>
        </div>
      </div>
    </div>
  );
}

function PhoneModal({ onClose }: { onClose: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,29,58,.55)' }}
      onClick={onClose}>
      <div style={{ background: 'white', borderRadius: 0, padding: '40px 32px', maxWidth: '400px', width: '90%', textAlign: 'center', boxShadow: '0 24px 80px rgba(0,0,0,.25)' }}
        onClick={e => e.stopPropagation()}>
        <div className="w-16 h-16 bg-orange-50 flex items-center justify-center mx-auto mb-6">
          <HelpCircle className="w-8 h-8 text-[#F5A623]" />
        </div>
        <h2 className="text-2xl font-black mb-2" style={{ color: '#0B1D3A' }}>Call Our Support</h2>
        <p className="text-sm mb-6" style={{ color: '#9AA3B5' }}>Our experts are ready to help you with your manufacturing needs.</p>
        <div className="py-4 px-6 bg-[#F8F9FC] border border-[#EEF1F6] mb-8">
          <p className="text-xs font-black text-[#9AA3B5] uppercase tracking-widest mb-1">Support Number</p>
          <a href="tel:+918095858589" className="text-xl font-black" style={{ color: '#F5A623' }}>+91-8095858589</a>
        </div>
        <button onClick={onClose} className="btn btn-primary w-full btn-lg">Close</button>
      </div>
    </div>
  );
}

/* ─── Main Navbar ───────────────────────────────────────────────────────────── */
export function Navbar({ onShowPopup }: { onShowPopup?: () => void }) {
  const [showHelp, setShowHelp] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [showLoc, setShowLoc] = useState(false);
  const [modalType, setModalType] = useState<string | null>(null);
  const { location, setLocation } = useLocation();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const helpRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (helpRef.current && !helpRef.current.contains(e.target as Node)) setShowHelp(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const userPortalHref = user?.role === 'ADMIN' ? '/admin/dashboard'
    : user?.role === 'MANUFACTURER' ? '/supplier/dashboard'
      : user?.role === 'LOGISTICS' ? '/logistics/dashboard'
        : '/buyer/dashboard';

  const isUserAdmin = user?.role === 'ADMIN';

  const navLinks = [
    { key: 'manufacturers', label: 'Manufacturers', href: '/manufacturers' },
    { key: 'rfq', label: "RFQ's", href: '/rfq' },
    { key: 'how-it-works', label: 'How it works', href: '/#how-it-works' },
    { key: 'resources', label: 'Resources', href: '/resources' },
  ];

  const cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Kolkata', 'Surat', 'All India'];

  return (
    <>
      <nav style={{ zIndex: 100, position: 'sticky', top: 0, background: 'white', borderBottom: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.04)' }}>
        {/* ── Row 1: Logo + Search + Auth buttons ── */}
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', height: '64px' }}>

            {/* Logo */}
            <div className="flex-1">
              <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 transition-opacity hover:opacity-80">
                <Logo size={38} />
              </Link>
            </div>

            {/* Search Bar — B2B Discovery Engine */}
            <div className="hidden md:flex flex-[2] justify-center">
              <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '580px', height: '42px', border: '1.5px solid #D1D5DB', borderRadius: 0, overflow: 'visible' }}>
                <LocationSearch value={location} onChange={setLocation} variant="ghost" />
                <div style={{ width: '1px', height: '24px', background: '#D1D5DB', flexShrink: 0 }} />
                <GlobalSearch location={location} />
              </div>
            </div>

            <div className="flex-1 flex items-center justify-end gap-2">
              <NotificationBell />
              <div className="hidden md:flex items-center gap-2">
                <button 
                  onClick={() => isAuthenticated ? router.push(userPortalHref) : router.push('/auth/login')}
                  className="px-4 py-2 text-xs font-bold border hover:bg-slate-50 transition-colors"
                  style={{ borderRadius: 0, borderColor: '#D1D5DB', color: '#0B1D3A' }}>
                  Login / Signup
                </button>
                <Link href={isUserAdmin ? '/admin/dashboard' : '/admin/login'}
                  className="px-4 py-2 text-xs font-bold text-white transition-all"
                  style={{ borderRadius: 0, background: '#0B1D3A' }}>
                  My Portal
                </Link>
              </div>
              <button className="md:hidden p-2 text-slate-700" onClick={() => setShowMobile(!showMobile)}>
                {showMobile ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Row 2: Navigation links ── */}
        <div className="hidden md:block" style={{ background: '#0B1D3A' }}>
          <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '40px' }}>
              <div className="flex items-center gap-8">
                {navLinks.map(l => (
                  <Link key={l.key} href={l.href}
                    className="text-xs font-bold uppercase tracking-wide transition-colors hover:text-orange-400"
                    style={{ color: 'rgba(255,255,255,.85)' }}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-6">
                <div className="relative" ref={helpRef}>
                  <button onClick={() => setShowHelp(!showHelp)}
                    className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide transition-colors hover:text-orange-400"
                    style={{ color: 'rgba(255,255,255,.85)' }}>
                    <HelpCircle className="w-3.5 h-3.5" /> Help <ChevronDown className="w-3 h-3 opacity-60" />
                  </button>
                  {showHelp && <HelpDropdown onClose={() => setShowHelp(false)} onAction={setModalType} />}
                </div>
                <Link href="/listing"
                  className="text-xs font-bold uppercase tracking-wide transition-colors hover:text-orange-400"
                  style={{ color: 'rgba(255,255,255,.85)' }}>
                  Pricing
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        {showMobile && (
          <div style={{ padding: '16px 24px 20px', borderTop: '1px solid #EEF1F6', background: 'white', animation: 'fadeIn .2s ease' }}>
            {/* Mobile search */}
            <div className="flex gap-2 mb-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 12px', background: '#F8F9FC', border: '1px solid #E2E8F0', borderRadius: 0, flexShrink: 0, cursor: 'pointer' }}
                onClick={() => setShowLoc(!showLoc)}>
                <MapPin style={{ width: '14px', height: '14px', color: '#F5A623' }} />
                <span className="text-xs font-bold">{location}</span>
              </div>
              <div style={{ flex: 1, border: '1px solid #E2E8F0', borderRadius: 0, overflow: 'visible' }}>
                <GlobalSearch location={location} compact onNavigate={() => setShowMobile(false)} />
              </div>
            </div>

            {showLoc && (
              <div className="mb-4 grid grid-cols-2 gap-1.5 p-3 bg-gray-50 rounded-none">
                {cities.map(c => (
                  <button key={c} onClick={() => { setLocation(c); setShowLoc(false); }}
                    className="text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest hover:bg-orange-100 rounded-none transition-colors"
                    style={{ color: '#0B1D3A', background: location === c ? '#FFF7ED' : 'transparent' }}>{c}</button>
                ))}
              </div>
            )}

            <div className="space-y-0.5">
              {navLinks.map(l => (
                <Link key={l.key} href={l.href} className="block py-3 text-sm font-bold border-b border-gray-50"
                  style={{ color: '#0B1D3A' }} onClick={() => setShowMobile(false)}>{l.label}</Link>
              ))}
              <Link href="/help" className="block py-3 text-sm font-bold border-b border-gray-50"
                style={{ color: '#0B1D3A' }} onClick={() => setShowMobile(false)}>Help Center</Link>
            </div>

            <div className="flex flex-col gap-2 mt-6">
              <button 
                onClick={() => { 
                  if (isAuthenticated) router.push(userPortalHref);
                  else router.push('/auth/login');
                  setShowMobile(false);
                }}
                className="w-full py-2.5 text-center text-xs font-bold border border-gray-200 rounded-none"
                style={{ color: '#0B1D3A' }}>
                Login / Signup
              </button>
              <Link href={isUserAdmin ? '/admin/dashboard' : '/admin/login'} 
                className="w-full py-2.5 text-center text-xs font-bold text-white rounded-none"
                style={{ background: '#0B1D3A' }} 
                onClick={() => setShowMobile(false)}>
                My Portal
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Modals */}
      {modalType === 'phone' && <PhoneModal onClose={() => setModalType(null)} />}
      {(modalType === 'feedback' || modalType === 'complaint') && <ActionModal type={modalType} onClose={() => setModalType(null)} />}
    </>
  );
}
