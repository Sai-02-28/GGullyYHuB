'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, MapPin, Package, Clock, ArrowRight, CheckCircle2, Star,
  Shield, Zap, Globe, BarChart2, BookOpen, Building2, X, Phone,
  MessageSquare, Mail, Menu, ChevronDown, HelpCircle, TrendingUp,
  Users, ChevronRight, Eye, Award
} from 'lucide-react';
import { useCreateDraftEnquiry, useAllCategories, useIndustries, useManufacturers, useEnquiries } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { useAuth } from '@/store/auth';

// ─── Scroll-reveal hook ──────────────────────────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('revealed'); }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.scroll-reveal').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

// ─── Welcome Popup ───────────────────────────────────────────────────────────
function WelcomePopup({ onClose, onPhoneSubmit }: { onClose: () => void; onPhoneSubmit: (phone: string) => void }) {
  const [phone, setPhone] = useState('');
  const { toast } = useToast();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) { toast('Please enter a valid 10-digit mobile number', 'warning'); return; }
    onPhoneSubmit(phone);
  };
  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-card" onClick={e => e.stopPropagation()}>
        <div className="popup-head">
          <img src="/logo.jpg" alt="GullyHub" className="w-12 h-12 rounded-2xl mx-auto mb-4" style={{ objectFit: 'contain', border: '2px solid rgba(245,166,35,.4)' }} />
          <h2 className="text-2xl font-black text-white mb-1">Find Buyers & Suppliers</h2>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,.65)' }}>Save Time, Money and Effort</p>
        </div>
        <form onSubmit={handleSubmit} className="p-7">
          <label className="lbl mb-2 block">Your Mobile Number</label>
          <div className="flex gap-2 mb-4">
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-shrink-0 text-sm font-bold"
              style={{ background: '#F8F9FC', border: '1.5px solid #EEF1F6', color: '#0B1D3A', minWidth: '80px' }}>
              🇮🇳 +91
            </div>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/, '').slice(0, 10))}
              className="inp flex-1" placeholder="Enter 10-digit mobile number" maxLength={10} autoFocus />
          </div>
          <div className="flex items-center gap-2 mb-5 text-sm font-medium" style={{ color: '#2ECC71' }}>
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />Your mobile number is safe with us
          </div>
          <button type="submit" className="btn btn-primary w-full btn-lg">
            CONTINUE <ArrowRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={onClose}
            className="w-full text-center mt-4 text-sm font-semibold transition-colors"
            style={{ color: '#9AA3B5' }}>
            Skip for now
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Help Dropdown ───────────────────────────────────────────────────────────
function HelpDropdown({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  return (
    <div style={{ position: 'absolute', top: 'calc(100% + 12px)', right: '-60px', background: 'white', border: '1px solid #EEF1F6', borderRadius: '16px', boxShadow: '0 20px 60px rgba(11,29,58,.18)', width: '320px', zIndex: 300, animation: 'dropIn .2s ease', overflow: 'hidden' }}>
      <div className="px-5 pb-3 pt-4" style={{ borderBottom: '1px solid #EEF1F6', background: '#F8F9FC' }}>
        <p className="text-xs font-black uppercase tracking-wider mb-3" style={{ color: '#9AA3B5' }}>Find Answers to Your Queries</p>
        <div className="flex gap-2">
          <button onClick={() => { router.push('/rfq'); onClose(); }} className="flex-1 py-2 px-3 rounded-xl text-sm font-bold transition-all hover:opacity-90" style={{ background: '#F5A623', color: '#0B1D3A' }}>For Buying</button>
          <button onClick={() => { router.push('/profile'); onClose(); }} className="flex-1 py-2 px-3 rounded-xl text-sm font-bold border transition-all hover:bg-gray-50" style={{ color: '#0B1D3A', borderColor: '#EEF1F6' }}>For Selling</button>
        </div>
      </div>
      {[
        { icon: MessageSquare, label: 'Share Feedback', sub: 'Tell us what you think', action: () => router.push('/help') },
        { icon: Shield, label: 'Raise a Complaint', sub: 'Report an issue with a supplier', action: () => router.push('/help') },
        { icon: Mail, label: 'Email Us', sub: 'hello@gullysales.com', action: () => window.open('mailto:hello@gullysales.com') },
        { icon: Phone, label: 'Call Us', sub: '+91-8095858589', action: () => window.open('tel:+918095858589') },
        { icon: MessageSquare, label: 'Chat With Us', sub: 'Live support available', action: () => router.push('/help') },
      ].map(item => (
        <button key={item.label} onClick={() => { item.action(); onClose(); }}
          className="w-full flex items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-orange-50"
          style={{ borderBottom: '1px solid #EEF1F6' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#FFF4DC' }}>
            <item.icon className="w-4 h-4" style={{ color: '#F5A623' }} />
          </div>
          <div>
            <div className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{item.label}</div>
            <div className="text-xs" style={{ color: '#9AA3B5' }}>{item.sub}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── Navbar ──────────────────────────────────────────────────────────────────
function Navbar({ onShowPopup }: { onShowPopup: () => void }) {
  const [showHelp, setShowHelp] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [location, setLocation] = useState('Bengaluru');
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const helpRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (helpRef.current && !helpRef.current.contains(e.target as Node)) setShowHelp(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleSearch = () => {
    const q = searchQ.trim();
    if (q) router.push(`/manufacturers?q=${encodeURIComponent(q)}&loc=${encodeURIComponent(location)}`);
    else router.push('/manufacturers');
  };

  const portalHref = user?.role === 'ADMIN' ? '/admin/dashboard'
    : user?.role === 'MANUFACTURER' ? '/supplier/dashboard'
      : user?.role === 'LOGISTICS' ? '/logistics/dashboard'
        : '/buyer';

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 12px rgba(11,29,58,.1)' }}>
      {/* Top navbar */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #EEF1F6' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, textDecoration: 'none' }}>
            <img src="/logo.jpg" alt="GullyHub" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'contain' }} />
            <div>
              <p style={{ fontWeight: 800, fontSize: 15, color: '#0B1D3A', lineHeight: 1.1 }}>GullyHub</p>
              <p style={{ fontSize: 10, fontWeight: 700, color: '#F5A623' }}>MANUFACTURING MARKETPLACE</p>
            </div>
          </Link>

          {/* Location selector */}
          <LocationSearch value={location} onChange={setLocation} />

          {/* Search bar */}
          <div style={{ flex: 1, display: 'flex', maxWidth: 500 }}>
            <input
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search products, services..."
              style={{ flex: 1, padding: '10px 14px', border: '1.5px solid #EEF1F6', borderRight: 'none', fontSize: 13, color: '#0B1D3A', outline: 'none', fontFamily: 'inherit', borderRadius: '8px 0 0 8px' }}
              onFocus={e => e.target.style.borderColor = '#F5A623'}
              onBlur={e => e.target.style.borderColor = '#EEF1F6'}
            />
            <button onClick={handleSearch}
              style={{ padding: '10px 20px', background: '#F5A623', border: '1.5px solid #F5A623', borderRadius: '0 8px 8px 0', fontSize: 13, fontWeight: 700, color: '#0B1D3A', cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>
              🔍 Search
            </button>
          </div>

          <div style={{ flex: 1 }} />

          {/* Right actions */}
          <NotificationBell />
          {isAuthenticated ? (
            <Link href={portalHref}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#0B1D3A', color: '#F5A623', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
              My Portal
            </Link>
          ) : (
            <>
              <Link href="/auth/login"
                style={{ padding: '8px 16px', background: 'transparent', border: '1.5px solid #EEF1F6', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#0B1D3A', textDecoration: 'none' }}>
                Login / Sign Up
              </Link>
              <Link href="/profile"
                style={{ padding: '8px 16px', background: '#0B1D3A', color: '#F5A623', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                List your profile
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Second tier nav — IndiaMART-style */}
      <nav style={{ background: '#0B1D3A', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Left nav links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            {[
              { label: 'MANUFACTURERS', href: '/manufacturers' },
              { label: "RFQ'S", href: '/buyer/enquiries' },
              { label: 'HOW IT WORKS', href: '#how-it-works' },
              { label: 'RESOURCES', href: '/resources' },
            ].map(({ label, href }) => (
              <Link key={label} href={href}
                style={{ padding: '0 16px', height: 40, display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,.75)', textDecoration: 'none', letterSpacing: '.04em', borderRight: '1px solid rgba(255,255,255,.06)', transition: 'all .15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#F5A623')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,.75)')}>
                {label}
              </Link>
            ))}
          </div>

          {/* Right: HELP + PRICING */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            {/* HELP dropdown */}
            <div ref={helpRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowHelp(h => !h)}
                style={{ padding: '0 16px', height: 40, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: showHelp ? '#F5A623' : 'rgba(255,255,255,.75)', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '.04em', borderRight: '1px solid rgba(255,255,255,.06)' }}>
                ⓘ HELP {showHelp ? '▲' : '▼'}
              </button>
              {showHelp && (
                <div style={{ position: 'absolute', right: 0, top: '100%', width: 320, background: '#fff', borderRadius: '0 0 12px 12px', boxShadow: '0 12px 40px rgba(11,29,58,.2)', zIndex: 200, overflow: 'hidden' }}>
                  {/* For Buying / For Selling tabs */}
                  <div style={{ display: 'flex', borderBottom: '1px solid #EEF1F6' }}>
                    <button style={{ flex: 1, padding: '10px 0', fontSize: 13, fontWeight: 700, background: '#F5A623', color: '#0B1D3A', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>For Buying</button>
                    <button style={{ flex: 1, padding: '10px 0', fontSize: 13, fontWeight: 600, background: '#F8F9FC', color: '#9AA3B5', border: 'none', borderLeft: '1px solid #EEF1F6', cursor: 'pointer', fontFamily: 'inherit' }}>For Selling</button>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    {[
                      { label: 'Share Feedback', icon: '💬', href: '/help' },
                      { label: 'Raise a Complaint', icon: '⚠️', href: '/buyer/tickets' },
                      { label: 'Email Us', icon: '✉️', href: 'mailto:support@gullyhub.com' },
                      { label: 'Call Us', icon: '📞', href: 'tel:+918000000000' },
                      { label: 'Help Center', icon: '❓', href: '/help' },
                    ].map(({ label, icon, href }) => (
                      <a key={label} href={href}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 13, color: '#0B1D3A', textDecoration: 'none', transition: 'background .15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#F8F9FC')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <span style={{ fontSize: 16 }}>{icon}</span>
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/pricing"
              style={{ padding: '0 16px', height: 40, display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,.75)', textDecoration: 'none', letterSpacing: '.04em', transition: 'all .15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F5A623')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,.75)')}>
              PRICING
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}


// ─── Hero ────────────────────────────────────────────────────────────────────
function Hero() {
  const { data: cats = [] } = useAllCategories();
  const createDraft = useCreateDraftEnquiry();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ requirement: '', quantity: '', categoryId: '', location: '', phone: '', buyerName: '', buyerEmail: '' });
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.requirement || !form.categoryId) { toast('Please fill in product/service and category', 'warning'); return; }
    try {
      // STEP 1: Create draft → redirect to full form with ID
      const result = await createDraft.mutateAsync({
        requirement: form.requirement,
        categoryId: form.categoryId,
        quantity: form.quantity || '1 unit',
        location: form.location,
        phone: form.phone,
        buyerName: form.buyerName,
        buyerEmail: form.buyerEmail,
      });
      toast('✅ Requirement saved! Complete your details for better matches.', 'success');
      // Redirect to full RFQ form with pre-filled data
      router.push(`/rfq?id=${result.id}&from=hero`);
    } catch { toast('Failed to submit. Please try again.', 'error'); }
  };

  return (
    <section className="hero-section" style={{ minHeight: '600px' }}>
      <div className="hero-dots" />
      <div className="container relative z-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left */}
          <div className="animate-slide-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-6"
              style={{ background: 'rgba(245,166,35,.2)', border: '1px solid rgba(245,166,35,.4)', color: '#F5A623' }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#F5A623' }} />
              India's #1 Manufacturing Marketplace
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight mb-6">
              Get Manufacturing Work<br />Done <span style={{ color: '#F5A623' }}>Faster</span> with<br />Verified Suppliers
            </h1>
            <p className="text-base lg:text-lg mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,.65)' }}>
              Submit your requirement and receive quotations from <strong style={{ color: 'rgba(255,255,255,.9)' }}>5,000+ verified manufacturers</strong> across India within 24 hours.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { title: 'Verified Manufacturers', sub: 'All suppliers are verified' },
                { title: 'Fast RFQ Matching', sub: 'Quotes in 24 hours' },
                { title: 'Secure Communication', sub: 'Direct & protected' },
              ].map(({ title, sub }) => (
                <div key={title} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#F5A623' }} />
                  <div>
                    <p className="text-xs font-bold text-white">{title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,.5)' }}>{sub}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Floating images */}
            <div className="relative h-44 hidden lg:block">
              <div className="absolute left-0 bottom-0 w-48 h-32 rounded-xl overflow-hidden float" style={{ border: '2px solid rgba(245,166,35,.4)', boxShadow: '0 8px 32px rgba(0,0,0,.5)' }}>
                <img src="/hero-laser.jpg" alt="Laser cutting" className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 text-xs font-bold text-white px-2 py-0.5 rounded-md" style={{ background: 'rgba(245,166,35,.9)' }}>Laser Cutting</div>
              </div>
              <div className="absolute left-44 bottom-4 w-40 h-28 rounded-xl overflow-hidden float-delay" style={{ border: '2px solid rgba(255,255,255,.15)', boxShadow: '0 8px 32px rgba(0,0,0,.5)' }}>
                <img src="/hero-sparks.jpg" alt="CNC machining" className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 text-xs font-bold text-white px-2 py-0.5 rounded-md" style={{ background: 'rgba(11,29,58,.85)' }}>CNC Machining</div>
              </div>
            </div>
          </div>

          {/* HERO RFQ Form */}
          <div className="animate-slide-right">
            <div className="bg-white rounded-2xl p-7 relative" style={{ boxShadow: '0 24px 80px rgba(0,0,0,.35)' }}>
              <div className="absolute -top-3 left-6 px-4 py-1 rounded-full text-xs font-black" style={{ background: '#F5A623', color: '#0B1D3A' }}>
                FREE — No Credit Card Needed
              </div>
              <h2 className="text-xl font-bold mb-1" style={{ color: '#0B1D3A' }}>Request a Free Quote</h2>
              <p className="text-sm mb-5" style={{ color: '#9AA3B5' }}>Get matched with verified manufacturers in 24 hours</p>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="lbl">Your Name</label>
                    <input value={form.buyerName} onChange={e => setForm(f => ({ ...f, buyerName: e.target.value }))} className="inp text-sm" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="lbl">Email</label>
                    <input type="email" value={form.buyerEmail} onChange={e => setForm(f => ({ ...f, buyerEmail: e.target.value }))} className="inp text-sm" placeholder="john@co.com" />
                  </div>
                </div>
                <div>
                  <label className="lbl">Product / Service Required <span style={{ color: '#F5A623' }}>*</span></label>
                  <input value={form.requirement} onChange={e => setForm(f => ({ ...f, requirement: e.target.value }))} className="inp text-sm" placeholder="e.g., CNC Machined Parts" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="lbl">Quantity <span style={{ color: '#F5A623' }}>*</span></label>
                    <input value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} className="inp text-sm" placeholder="e.g., 5000 units" />
                  </div>
                  <div>
                    <label className="lbl">Category <span style={{ color: '#F5A623' }}>*</span></label>
                    <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="inp text-sm" required>
                      <option value="">Select Category</option>
                      {(cats as any[]).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="lbl">Location</label>
                    <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="inp text-sm" placeholder="City, State" />
                  </div>
                  <div>
                    <label className="lbl">Phone Number</label>
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="inp text-sm" placeholder="+91 98765 43210" />
                  </div>
                </div>
                <button type="submit" disabled={createDraft.isPending} className="btn btn-primary w-full" style={{ padding: '13px', fontSize: '15px' }}>
                  {createDraft.isPending
                    ? <><div className="w-4 h-4 rounded-full animate-spin flex-shrink-0" style={{ border: '2px solid rgba(11,29,58,.3)', borderTopColor: '#0B1D3A' }} />Submitting...</>
                    : <>Get Free Quotes — It's Free! <ArrowRight className="w-4 h-4" /></>}
                </button>
                <p className="text-xs text-center" style={{ color: '#9AA3B5' }}>🔒 Trusted by <strong style={{ color: '#0B1D3A' }}>5,000+</strong> businesses · No spam</p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Stats Bar ───────────────────────────────────────────────────────────────
function StatsBar() {
  return (
    <div className="stats-bar">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[{ num: '5,000+', lbl: 'Verified Manufacturers', sub: 'Across all industries' }, { num: '20,000+', lbl: 'RFQs Processed', sub: 'Monthly quote requests' }, { num: '100+', lbl: 'Manufacturing Categories', sub: 'Specialized capabilities' }, { num: '50+', lbl: 'Cities Covered', sub: 'Nationwide network' }].map(s => (
            <div key={s.lbl} className="text-center">
              <div className="text-3xl font-black" style={{ color: '#0B1D3A' }}>{s.num}</div>
              <div className="text-xs font-bold mt-1" style={{ color: '#0B1D3A' }}>{s.lbl}</div>
              <div className="text-xs opacity-60" style={{ color: '#0B1D3A' }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Latest Requirements ──────────────────────────────────────────────────────
function LatestRequirements() {
  const router = useRouter();
  const { data } = useEnquiries({ limit: 6 });
  const enqs = data?.data ?? [];
  const fallback = [
    { id: '1', enquiryNumber: 'ENQ001', requirement: 'CNC Precision Parts - Aerospace Grade', quantity: '500 units', location: 'Bangalore, Karnataka', createdAt: new Date().toISOString(), category: { name: 'CNC Machining' }, status: 'NEW' },
    { id: '2', enquiryNumber: 'ENQ002', requirement: 'Custom Metal Brackets - Industrial Grade', quantity: '2000 units', location: 'Pune, Maharashtra', createdAt: new Date().toISOString(), category: { name: 'Fabrication' }, status: 'MATCHED' },
    { id: '3', enquiryNumber: 'ENQ003', requirement: 'Food Grade Packaging Pouches', quantity: '10000 units', location: 'Ahmedabad, Gujarat', createdAt: new Date().toISOString(), category: { name: 'Food Grade Packaging' }, status: 'NEW' },
    { id: '4', enquiryNumber: 'ENQ004', requirement: 'Injection Molded Plastic Components', quantity: '5000 units', location: 'Chennai, Tamil Nadu', createdAt: new Date().toISOString(), category: { name: 'Injection Molding' }, status: 'NEW' },
    { id: '5', enquiryNumber: 'ENQ005', requirement: 'PCB Assembly for IoT Devices', quantity: '1000 units', location: 'Hyderabad, Telangana', createdAt: new Date().toISOString(), category: { name: 'PCB Assembly' }, status: 'MATCHED' },
    { id: '6', enquiryNumber: 'ENQ006', requirement: 'Laser Cut Stainless Steel Parts', quantity: '3000 units', location: 'Delhi NCR', createdAt: new Date().toISOString(), category: { name: 'Laser Cutting' }, status: 'NEW' },
  ];
  const items = enqs.length > 0 ? enqs : fallback;

  return (
    <section className="section scroll-reveal" style={{ background: '#F8F9FC' }}>
      <div className="container">
        <div className="sec-head">
          <p className="label">Live Requirements</p>
          <h2 className="h2">Latest Buyer Requirements</h2>
          <div className="orange-bar" />
          <p className="lead mt-3">Connect with active buyers looking for manufacturing services right now</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {items.map((e: any) => (
            <div key={e.id} className="req-card scroll-reveal" onClick={() => router.push('/rfq')}>
              <div className="flex items-center justify-between mb-3">
                <span className="tag">{e.category?.name ?? 'General'}</span>
                <span className="text-xs font-bold" style={{ color: '#9AA3B5' }}>{e.enquiryNumber}</span>
              </div>
              <h3 className="font-bold mb-3 text-sm leading-snug" style={{ color: '#0B1D3A' }}>{e.requirement}</h3>
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#9AA3B5' }}><Package className="w-3.5 h-3.5" />{e.quantity}</div>
                <div className="flex items-center gap-2 text-xs" style={{ color: '#9AA3B5' }}><MapPin className="w-3.5 h-3.5" />{e.location ?? 'India'}</div>
                <div className="flex items-center gap-2 text-xs" style={{ color: '#9AA3B5' }}><Clock className="w-3.5 h-3.5" />2 hours ago</div>
              </div>
              <button onClick={e2 => { e2.stopPropagation(); router.push('/rfq'); }} className="btn btn-outline w-full btn-sm">
                View Requirement <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/buyer/enquiries" className="btn btn-navy btn-lg">View All RFQs <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── Capabilities ─────────────────────────────────────────────────────────────
function Capabilities() {
  const router = useRouter();
  const { data: cats = [] } = useAllCategories();
  const capItems = (cats as any[]).length > 0
    ? (cats as any[]).slice(0, 9)
    : [
      { id: '1', name: 'CNC Machining', items: ['Milling & Turning', '5-Axis Machining', 'Precision Tolerances', 'Aluminum & Steel', 'Prototyping', 'High Volume'] },
      { id: '2', name: 'Metal Fabrication', items: ['Sheet Metal', 'Laser Cutting', 'Welding', 'Plasma Cutting', 'Bending & Rolling', 'Steel Structures'] },
      { id: '3', name: 'Injection Molding', items: ['Plastic Molds', 'Rubber Molding', 'Insert Molding', 'Overmolding', 'Rapid Prototyping', 'High Volume'] },
      { id: '4', name: 'Tool & Die Making', items: ['Die Design', 'Progressive Dies', 'Jigs & Fixtures', 'Gauges', 'Tool Repair', 'Precision Tools'] },
      { id: '5', name: 'Casting & Forging', items: ['Investment Casting', 'Die Casting', 'Sand Casting', 'Drop Forging', 'Closed Die Forging', 'Heat Treatment'] },
      { id: '6', name: 'PCB Assembly', items: ['SMT Assembly', 'Through-Hole', 'PCB Design', 'Testing & QC', 'Prototype Runs', 'High Volume'] },
      { id: '7', name: 'Food Grade Packaging', items: ['Flexible Pouches', 'Rigid Packaging', 'Lamination', 'Printing', 'Seal Testing', 'Compliance'] },
      { id: '8', name: 'Laser Cutting', items: ['Sheet Metal', 'Acrylic', 'Engraving', 'Marking', 'Tube Cutting', 'Bevel Cutting'] },
      { id: '9', name: 'Welding & Fabrication', items: ['MIG Welding', 'TIG Welding', 'Arc Welding', 'Structural Steel', 'Pipe Welding', 'Quality Inspection'] },
    ];

  return (
    <section className="section">
      <div className="container">
        <div className="sec-head">
          <p className="label">What We Offer</p>
          <h2 className="h2">Browse Manufacturing Capabilities</h2>
          <div className="orange-bar" />
          <p className="lead mt-3">Find the right manufacturing partner for your specific needs</p>
        </div>
        {/* Manufacturing image */}
        <div className="scroll-reveal mb-10 rounded-2xl overflow-hidden relative" style={{ height: '220px', border: '1px solid #EEF1F6', boxShadow: '0 8px 32px rgba(11,29,58,.12)' }}>
          <img src="/hero-parts.jpg" alt="Manufacturing parts" className="w-full h-full object-cover img-hover" />
          <div className="absolute inset-0 flex items-center" style={{ background: 'linear-gradient(90deg,rgba(11,29,58,.8),rgba(11,29,58,.2))' }}>
            <div className="px-10">
              <p className="text-2xl font-black text-white mb-2">Precision Manufacturing</p>
              <p style={{ color: 'rgba(255,255,255,.7)' }}>CNC Machined Parts to ±0.001mm Tolerance</p>
              <button onClick={() => router.push('/rfq')} className="btn btn-primary mt-4 btn-sm">Get Quotes Now</button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {capItems.map((cap: any, i: number) => (
            <div key={cap.id} className="feat-card scroll-reveal cursor-pointer" style={{ animationDelay: `${i * 0.05}s` }} onClick={() => router.push('/manufacturers')}>
              <h3 className="font-bold mb-3" style={{ color: '#0B1D3A' }}>{cap.name}</h3>
              <ul className="space-y-1.5 mb-5">
                {(cap.items || ['Quality Products', 'Fast Delivery', 'Certified Suppliers', 'Competitive Pricing', '24h Response', 'Bulk Orders']).map((item: string) => (
                  <li key={item} className="flex items-center gap-2 text-sm" style={{ color: '#5A6680' }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#F5A623' }} />{item}
                  </li>
                ))}
              </ul>
              <button className="flex items-center gap-1 text-sm font-bold transition-all hover:gap-2" style={{ color: '#F5A623' }}>
                Get Quotes <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Industries ───────────────────────────────────────────────────────────────
function Industries() {
  const router = useRouter();
  const { data: industries = [] } = useIndustries();
  const icons: Record<string, string> = { 'Metal & Heavy Engineering': '⚙️', 'Automotive Manufacturing': '🚗', 'Textile & Apparel': '👕', 'Chemical & Petrochemical': '🧪', 'Packaging & Labels': '📦', 'Food & Beverage Processing': '🍕', 'Pharmaceutical & Healthcare': '💊', 'Electronics & PCB': '💻' };
  const descs: Record<string, string> = { 'Metal & Heavy Engineering': 'Precision parts, CNC machining, casting & fabrication for industrial applications', 'Automotive Manufacturing': 'Auto parts, injection molding, assembly & tooling for automotive sector', 'Textile & Apparel': 'Fabric processing, garment manufacturing & dyeing solutions', 'Chemical & Petrochemical': 'Industrial chemicals, polymers & specialty materials', 'Packaging & Labels': 'Food-grade packaging, flexible pouches & label printing', 'Food & Beverage Processing': 'Food processing equipment & hygienic packaging solutions', 'Pharmaceutical & Healthcare': 'Pharma manufacturing, medical devices & GMP compliance', 'Electronics & PCB': 'PCB assembly, electronic components & IoT enclosures' };
  const counts: Record<string, string> = { 'Metal & Heavy Engineering': '850+', 'Automotive Manufacturing': '620+', 'Textile & Apparel': '480+', 'Chemical & Petrochemical': '320+', 'Packaging & Labels': '540+', 'Food & Beverage Processing': '380+', 'Pharmaceutical & Healthcare': '290+', 'Electronics & PCB': '410+' };
  const items = (industries as any[]).length > 0 ? industries : Object.entries(icons).map(([name, icon]) => ({ id: name, name, icon }));

  return (
    <section className="section" style={{ background: '#F8F9FC' }}>
      <div className="container">
        <div className="sec-head">
          <p className="label">Industry Expertise</p>
          <h2 className="h2">Solutions by Industry</h2>
          <div className="orange-bar" />
          <p className="lead mt-3">Industry-specific manufacturing expertise for your unique requirements</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(items as any[]).slice(0, 6).map((ind: any, i: number) => (
            <div key={ind.id} className="card group scroll-reveal" style={{ cursor: 'pointer', animationDelay: `${i * 0.06}s` }} onClick={() => router.push('/manufacturers')}>
              <div className="text-4xl mb-3">{icons[ind.name] ?? '🏭'}</div>
              <h3 className="font-bold mb-2 group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>{ind.name}</h3>
              <p className="text-sm leading-relaxed mb-3" style={{ color: '#9AA3B5' }}>{descs[ind.name] ?? 'Specialized manufacturing solutions'}</p>
              <p className="text-xs font-bold mb-4" style={{ color: '#F5A623' }}>{counts[ind.name] ?? '300+'} suppliers</p>
              <button className="btn btn-outline btn-sm w-full">Explore Suppliers <ArrowRight className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Verified Manufacturers ────────────────────────────────────────────────────
function VerifiedManufacturers() {
  const router = useRouter();
  const { data } = useManufacturers({ status: 'APPROVED', limit: 6 });
  const mfgs = data?.data ?? [];
  const fallback = [
    { id: '1', companyName: 'Precision Manufacturing Inc.', location: 'Los Angeles, CA', categories: [{ category: { name: 'CNC Machining' } }], capabilities: [{ capability: { name: 'Sheet Metal' } }, { capability: { name: 'Assembly' } }], description: 'Precision CNC components for aerospace and automotive.' },
    { id: '2', companyName: 'Advanced Plastics Corp.', location: 'Houston, TX', categories: [{ category: { name: 'Injection Molding' } }], capabilities: [{ capability: { name: 'Extrusion' } }, { capability: { name: 'Tool Design' } }], description: 'Plastic injection molding specialists.' },
    { id: '3', companyName: 'MetalWorks Industries', location: 'Chicago, IL', categories: [{ category: { name: 'Fabrication' } }], capabilities: [{ capability: { name: 'Forging' } }, { capability: { name: 'Machining' } }], description: 'Heavy metal fabrication and casting.' },
    { id: '4', companyName: 'TechFab Solutions', location: 'San Jose, CA', categories: [{ category: { name: 'PCB Assembly' } }], capabilities: [{ capability: { name: '3D Printing' } }, { capability: { name: 'Prototyping' } }], description: 'PCB assembly and electronic components.' },
    { id: '5', companyName: 'Industrial Welding Co.', location: 'Detroit, MI', categories: [{ category: { name: 'Welding' } }], capabilities: [{ capability: { name: 'Fabrication' } }, { capability: { name: 'Steel Structures' } }], description: 'Industrial welding and structural steel.' },
    { id: '6', companyName: 'Rapid Proto Systems', location: 'Austin, TX', categories: [{ category: { name: 'CNC Machining' } }], capabilities: [{ capability: { name: '3D Printing' } }, { capability: { name: 'Low Volume' } }], description: 'Rapid prototyping and low-volume production.' },
  ];
  const items = mfgs.length > 0 ? mfgs : fallback;

  return (
    <section className="section">
      <div className="container">
        <div className="sec-head">
          <p className="label">Our Partners</p>
          <h2 className="h2">Verified Manufacturers</h2>
          <div className="orange-bar" />
          <p className="lead mt-3">Connect with trusted manufacturing partners ready to quote your project</p>
        </div>
        {/* Big hero image */}
        <div className="scroll-reveal mb-10 rounded-2xl overflow-hidden relative" style={{ height: '200px' }}>
          <img src="/mfg-grow.jpg" alt="Manufacturing workforce" className="w-full h-full object-cover img-hover" />
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(11,29,58,.6)' }}>
            <div className="text-center text-white">
              <p className="text-3xl font-black mb-2">5,000+ Verified Manufacturers</p>
              <p style={{ color: 'rgba(255,255,255,.75)' }}>All certified, background-checked and ready to quote</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {items.map((m: any, i: number) => (
            <div key={m.id} className="card group scroll-reveal" style={{ cursor: 'pointer', animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sm group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>{m.companyName}</h3>
                  <div className="flex items-center gap-1 mt-1 text-xs" style={{ color: '#9AA3B5' }}>
                    <MapPin className="w-3 h-3" />{m.location}
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#2ECC71' }} />
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {m.categories?.slice(0, 1).map((mc: any) => <span key={mc.category?.id} className="tag">{mc.category?.name}</span>)}
                {m.capabilities?.slice(0, 2).map((mc: any) => <span key={mc.capability?.id} className="tag">{mc.capability?.name}</span>)}
              </div>
              {m.description && <p className="text-xs mb-3 line-clamp-2" style={{ color: '#9AA3B5' }}>{m.description}</p>}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 text-xs" style={{ color: '#9AA3B5' }}><Clock className="w-3 h-3" />Avg. 3 hours · 180+ orders</div>
                <div className="flex items-center gap-1 text-xs font-bold" style={{ color: '#0B1D3A' }}>
                  <Star className="w-3.5 h-3.5" style={{ color: '#F5A623', fill: '#F5A623' }} />4.8/5.0
                </div>
              </div>
              <button onClick={() => router.push('/rfq')} className="btn btn-primary w-full btn-sm">Contact Supplier</button>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/manufacturers" className="btn btn-primary btn-lg">View All Manufacturers <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const router = useRouter();
  const features = [
    { icon: CheckCircle2, title: 'Verified Supplier Network', desc: 'Every manufacturer undergoes rigorous verification including business docs, capability assessment, and quality certifications.', color: '#2ECC71' },
    { icon: Zap, title: 'Smart RFQ Matching Engine', desc: 'Proprietary algorithm analyzes your requirements and instantly matches you with the most suitable manufacturers.', color: '#F5A623' },
    { icon: MessageSquare, title: 'Direct Communication', desc: 'Skip intermediaries. Chat, share CAD files and negotiate terms directly with suppliers.', color: '#00BCD4' },
    { icon: Search, title: 'Category-Based Discovery', desc: 'Browse by capabilities, certifications and industries. Find exactly the right manufacturing partner.', color: '#0B1D3A' },
    { icon: BarChart2, title: 'Faster Procurement', desc: 'Cut procurement from weeks to days. Get multiple quotes in 24-48 hours.', color: '#E91E63' },
    { icon: Globe, title: 'Nationwide Coverage', desc: 'Access manufacturers across all of India. Whether you need local or specialized capabilities.', color: '#7C3AED' },
  ];
  return (
    <>
      <section id="how-it-works" className="section" style={{ background: '#0B1D3A' }}>
        <div className="container">
          <div className="sec-head">
            <p className="label" style={{ color: '#F5A623' }}>Simple Process</p>
            <h2 className="h2 text-white">How It Works</h2>
            <div className="orange-bar" />
            <p className="lead mt-3" style={{ color: 'rgba(255,255,255,.6)' }}>Get from requirement to quote in three simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: '01', icon: '📋', title: 'Submit Requirement', desc: 'Fill the free RFQ form with your manufacturing specs, quantity, and timeline.' },
              { num: '02', icon: '🤖', title: 'AI Matching', desc: 'Our algorithm matches you with verified manufacturers based on capabilities and location.' },
              { num: '03', icon: '💬', title: 'Receive Quotes', desc: 'Compare detailed quotes from multiple suppliers and communicate directly to finalize.' },
            ].map((s, i) => (
              <div key={s.num} className="text-center scroll-reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl"
                  style={{ background: 'rgba(245,166,35,.15)', border: '1px solid rgba(245,166,35,.3)' }}>
                  {s.icon}
                </div>
                <div className="text-xs font-black mb-2" style={{ color: '#F5A623' }}>{s.num}</div>
                <h3 className="font-bold text-white mb-2">{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,.5)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section" style={{ background: '#F8F9FC' }}>
        <div className="container">
          <div className="sec-head">
            <p className="label">Our Advantages</p>
            <h2 className="h2">Why Businesses Choose GullyHub</h2>
            <div className="orange-bar" />
            <p className="lead mt-3">The most comprehensive manufacturing procurement platform for Indian businesses</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div key={f.title} className="feat-card group scroll-reveal" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110" style={{ background: `${f.color}15`, border: `1px solid ${f.color}25` }}>
                  <f.icon className="w-5 h-5" style={{ color: f.color }} />
                </div>
                <h3 className="font-bold mb-2" style={{ color: '#0B1D3A' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#9AA3B5' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Manufacturer CTA ─────────────────────────────────────────────────────────
function ManufacturerCTA() {
  const router = useRouter();
  function Chk({ className, style }: any) { return <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>; }
  return (
    <section className="section scroll-reveal">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-4" style={{ background: '#FFF4DC', color: '#D48A0F', border: '1px solid #FECD6A' }}>For Manufacturers</span>
            <h2 className="h2 mb-4">Grow Your Manufacturing Business</h2>
            <p className="lead mb-6">Join thousands of manufacturers growing by connecting with qualified buyers on GullyHub.</p>
            <div className="space-y-5 mb-8">
              {[
                { icon: TrendingUp, title: 'Receive Buyer Enquiries', desc: 'Get matched with active buyers looking for your specific manufacturing capabilities', color: '#F5A623' },
                { icon: Eye, title: 'Increase Visibility', desc: 'Showcase your capabilities to thousands of businesses searching for manufacturing partners', color: '#2ECC71' },
                { icon: Globe, title: 'Expand Your Reach', desc: 'Connect with buyers beyond your local market and grow your business nationwide', color: '#00BCD4' },
              ].map(({ icon: Icon, title, desc, color }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}><Icon className="w-5 h-5" style={{ color }} /></div>
                  <div><p className="font-bold mb-0.5" style={{ color: '#0B1D3A' }}>{title}</p><p className="text-sm" style={{ color: '#9AA3B5' }}>{desc}</p></div>
                </div>
              ))}
            </div>
            <button onClick={() => router.push('/profile')} className="btn btn-outline-navy btn-lg">Create Your Manufacturing Profile <ArrowRight className="w-4 h-4" /></button>
          </div>
          <div className="rounded-2xl p-7" style={{ background: '#0B1D3A', border: '1px solid rgba(255,255,255,.08)' }}>
            <h3 className="font-bold text-white text-lg mb-5">What You Get</h3>
            <div className="space-y-2.5 mb-6">
              {['Dedicated company profile page', 'Showcase your capabilities & certifications', 'Receive targeted RFQ notifications', 'Direct communication with buyers', 'Portfolio & case studies section', 'Analytics & performance tracking', 'Priority placement in search results', 'Lead management dashboard'].map(f => (
                <div key={f} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#F5A623' }}>
                    <Chk className="w-3 h-3 font-black" style={{ color: '#0B1D3A' }} />
                  </div>
                  <span className="text-sm" style={{ color: 'rgba(255,255,255,.8)' }}>{f}</span>
                </div>
              ))}
            </div>
            <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,.4)' }}>Manufacturers have increased their quote volume by an average of 40%</p>
            <button onClick={() => router.push('/listing')} className="btn btn-primary w-full">Learn more about listing <ArrowRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Resources ─────────────────────────────────────────────────────────────────
function Resources() {
  const router = useRouter();
  const resources = [
    { type: 'GUIDE', title: 'How to Choose the Right Manufacturer', desc: 'A comprehensive guide to evaluating manufacturing partners based on capabilities and track record.', time: '8 min read' },
    { type: 'BEST PRACTICES', title: 'RFQ Best Practices for Buyers', desc: 'Learn how to write effective RFQs that get better responses and accurate quotes.', time: '6 min read' },
    { type: 'STRATEGY', title: 'Manufacturing Cost Optimization Tips', desc: 'Strategic approaches to reduce costs without compromising quality or timelines.', time: '10 min read' },
    { type: 'QUALITY', title: 'Quality Control & Inspection Standards', desc: 'Understanding manufacturing quality standards, inspection protocols, and certifications.', time: '7 min read' },
  ];
  return (
    <section className="section scroll-reveal" style={{ background: '#F8F9FC' }}>
      <div className="container">
        <div className="sec-head">
          <p className="label">Knowledge Hub</p>
          <h2 className="h2">Resources & Insights</h2>
          <div className="orange-bar" />
          <p className="lead mt-3">Expert guidance to help you make better manufacturing procurement decisions</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {resources.map(r => (
            <div key={r.title} className="card group cursor-pointer scroll-reveal" onClick={() => router.push('/resources')}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: '#FFF4DC', border: '1px solid #FECD6A' }}>
                <BookOpen className="w-4 h-4" style={{ color: '#D48A0F' }} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#F5A623' }}>{r.type}</span>
              <h3 className="font-bold text-sm mt-2 mb-2 group-hover:text-orange-500 transition-colors leading-snug" style={{ color: '#0B1D3A' }}>{r.title}</h3>
              <p className="text-xs leading-relaxed mb-4" style={{ color: '#9AA3B5' }}>{r.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#9AA3B5' }}>{r.time}</span>
                <button className="flex items-center gap-1 text-xs font-bold transition-all hover:gap-2" style={{ color: '#F5A623' }}>
                  Read More <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/resources" className="btn btn-navy btn-lg">View All Resources <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── CTA Section ──────────────────────────────────────────────────────────────
function CTASection() {
  const router = useRouter();
  return (
    <section className="section scroll-reveal" style={{ position: 'relative', overflow: 'hidden', background: '#0B1D3A' }}>
      {/* Full background image */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <img src="/hero-sparks.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(11,29,58,0.92) 0%, rgba(11,45,74,0.85) 50%, rgba(0,97,120,0.80) 100%)' }} />
      </div>
      {/* Dot pattern overlay */}
      <div className="hero-dots absolute inset-0 opacity-20" style={{ zIndex: 1 }} />
      {/* Content */}
      <div className="container relative text-center" style={{ zIndex: 2 }}>
        <div style={{ display: 'inline-block', background: 'rgba(245,166,35,.15)', border: '1px solid rgba(245,166,35,.3)', borderRadius: 20, padding: '4px 16px', marginBottom: 20 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#F5A623', letterSpacing: '.08em' }}>JOIN 10,000+ BUSINESSES</span>
        </div>
        <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
          Start Receiving Quotes <span style={{ color: '#F5A623' }}>Today</span>
        </h2>
        <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: 'rgba(255,255,255,.7)' }}>
          Join thousands of businesses that have streamlined their manufacturing procurement process
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap mb-6">
          <button onClick={() => router.push('/rfq')} className="btn btn-primary btn-lg" style={{ boxShadow: '0 8px 24px rgba(245,166,35,.4)' }}>
            Post Your Requirement <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={() => router.push('/profile')} className="btn btn-lg" style={{ background: 'rgba(255,255,255,.08)', border: '2px solid rgba(255,255,255,.25)', color: 'white', backdropFilter: 'blur(8px)' }}>
            Become a Supplier
          </button>
        </div>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,.35)' }}>No credit card required · Free to get started · Cancel anytime</p>
      </div>
    </section>
  );
}

// ─── Logistics Partner Banner ─────────────────────────────────────────────────
function LogisticsBanner() {
  const router = useRouter();
  return (
    <section style={{ background: '#0A3D55', padding: '64px 24px', borderTop: '3px solid #00BCD4' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 40 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,188,212,.2)', border: '1px solid rgba(0,188,212,.4)', borderRadius: 20, padding: '4px 14px', marginBottom: 16 }}>
            <span style={{ fontSize: 16 }}>🚚</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#00E5FF', letterSpacing: '.06em' }}>FOR LOGISTICS PROVIDERS</span>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: '#fff', marginBottom: 10, lineHeight: 1.3 }}>
            Are you a Transporter or Fleet Owner?<br />
            <span style={{ color: '#00E5FF' }}>Partner with GullyHub Logistics</span>
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,.65)', lineHeight: 1.8, maxWidth: 580, marginBottom: 24 }}>
            Get consistent shipment jobs from verified manufacturers. Register your fleet, set your service areas, and start receiving logistics requests directly on your dashboard.
          </p>
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
            {[
              { icon: '📦', text: 'Regular shipment jobs' },
              { icon: '💰', text: 'Transparent payments' },
              { icon: '📍', text: 'Choose your routes' },
              { icon: '⚡', text: 'Quick onboarding' },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,.8)', fontWeight: 600 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <button
            onClick={() => router.push('/logistics-register')}
            style={{ padding: '15px 34px', background: 'linear-gradient(135deg, #00BCD4, #0097A7)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', boxShadow: '0 8px 28px rgba(0,188,212,.45)', letterSpacing: '.02em' }}>
            Register as Logistics Partner →
          </button>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', textAlign: 'center' }}>Free to join · Admin verified · Start earning</p>
        </div>
      </div>
    </section>
  );
}

// ─── Full Footer ──────────────────────────────────────────────────────────────
function Footer() {
  const footerCols = [
    { title: 'Company', links: [{ l: 'About Us', h: '/about' }, { l: 'Careers', h: '/careers' }, { l: 'Press & Media', h: '/about' }, { l: 'Partners', h: '/about' }, { l: 'Blog & News', h: '/resources' }] },
    { title: 'For Buyers', links: [{ l: 'Post Requirement', h: '/rfq' }, { l: 'Browse Categories', h: '/manufacturers' }, { l: 'Find Manufacturers', h: '/manufacturers' }, { l: 'How It Works', h: '#how-it-works' }, { l: 'View All RFQs', h: '/rfq' }] },
    { title: 'For Manufacturers', links: [{ l: 'List Your Business', h: '/profile' }, { l: 'Pricing Plans', h: '/listing' }, { l: 'Learn More About Listing', h: '/listing' }, { l: 'Success Stories', h: '/resources' }, { l: 'Partner Program', h: '/listing' }] },
    { title: 'Support & Legal', links: [{ l: 'Help Center', h: '/help' }, { l: 'Contact Support', h: '/help' }, { l: "FAQ's", h: '/help' }, { l: 'Terms of Service', h: '/terms' }, { l: 'Privacy Policy', h: '/privacy' }] },
  ];
  return (
    <footer style={{ background: '#07111F', borderTop: '1px solid rgba(255,255,255,.06)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 32px 0' }}>
        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 40, marginBottom: 48, alignItems: 'start' }}>
          {/* Brand column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <img src="/logo.jpg" alt="GullyHub" style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'contain' }} />
              <div>
                <p style={{ fontWeight: 800, fontSize: 16, color: '#fff', lineHeight: 1.1 }}>GullyHub</p>
                <p style={{ fontSize: 10, fontWeight: 700, color: '#F5A623', letterSpacing: '.06em' }}>MANUFACTURING MARKETPLACE</p>
              </div>
            </div>
            <p style={{ fontSize: 13, color: '#4A5568', lineHeight: 1.8, marginBottom: 20, maxWidth: 280 }}>
              India's most comprehensive B2B manufacturing marketplace. Connecting buyers with verified manufacturers since 2024.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              <p style={{ fontSize: 12, color: '#4A5568' }}>📍 #257, 3rd Floor, Sri Nanjundeshwara Complex,<br />Nagarbhavi 8th Block, Bengaluru – 560072</p>
              <p style={{ fontSize: 12, color: '#4A5568' }}>📞 <a href="tel:+918095858589" style={{ color: '#F5A623', fontWeight: 600, textDecoration: 'none' }}>+91-8095858589</a></p>
              <p style={{ fontSize: 12, color: '#4A5568' }}>✉️ <a href="mailto:hello@gullysales.com" style={{ color: '#F5A623', fontWeight: 600, textDecoration: 'none' }}>hello@gullysales.com</a></p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: 'LinkedIn', icon: '💼', href: 'https://linkedin.com' },
                { label: 'Twitter', icon: '🐦', href: 'https://twitter.com' },
                { label: 'Facebook', icon: '📘', href: 'https://facebook.com' },
              ].map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                  style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)', textDecoration: 'none', transition: 'background .2s', fontSize: 15 }}
                  title={s.label}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(245,166,35,.15)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,.06)')}
                >{s.icon}</a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footerCols.map(col => (
            <div key={col.title}>
              <p style={{ fontSize: 11, fontWeight: 800, color: '#fff', letterSpacing: '.08em', marginBottom: 16, textTransform: 'uppercase' }}>{col.title}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map(({ l, h }) => (
                  <li key={l}>
                    <Link href={h} style={{ fontSize: 13, color: '#4A5568', textDecoration: 'none', transition: 'color .15s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#F5A623')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#4A5568')}
                    >{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,.06)', marginBottom: 24 }} />

        {/* Bottom bar */}
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: '#2D3748' }}>© {new Date().getFullYear()} Gully Sales Private Limited. All rights reserved.</span>
            <span style={{ fontSize: 12, color: '#2D3748' }}>·</span>
            <span style={{ fontSize: 12, color: '#2D3748' }}>A product of</span>
            <a href="https://www.gullysales.com" target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 12, fontWeight: 700, color: '#F5A623', textDecoration: 'none', letterSpacing: '.01em' }}>
              GullySales
            </a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {[{ l: 'Terms of Service', h: '/terms' }, { l: 'Privacy Policy', h: '/privacy' }, { l: 'Help Center', h: '/help' }].map(({ l, h }) => (
              <Link key={l} href={h} style={{ fontSize: 12, color: '#2D3748', textDecoration: 'none', transition: 'color .15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#F5A623')}
                onMouseLeave={e => (e.currentTarget.style.color = '#2D3748')}
              >{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── CSS for scroll reveal ────────────────────────────────────────────────────
const scrollRevealStyle = `
.scroll-reveal { opacity: 0; transform: translateY(28px); transition: opacity .6s ease, transform .6s ease; }
.scroll-reveal.revealed { opacity: 1; transform: translateY(0); }
`;

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const router = useRouter();
  const [showPopup, setShowPopup] = useState(false);

  useScrollReveal();

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem('gh_popup_shown');
    if (!alreadyShown) {
      const t = setTimeout(() => setShowPopup(true), 3500);
      return () => clearTimeout(t);
    }
  }, []);

  const handlePhoneSubmit = (phone: string) => {
    sessionStorage.setItem('gh_popup_shown', '1');
    sessionStorage.setItem('gh_buyer_phone', phone);
    setShowPopup(false);
    router.push('/buyer');
  };

  const handlePopupClose = () => {
    sessionStorage.setItem('gh_popup_shown', '1');
    setShowPopup(false);
  };

  return (
    <>
      <style>{scrollRevealStyle}</style>
      {showPopup && <WelcomePopup onClose={handlePopupClose} onPhoneSubmit={handlePhoneSubmit} />}
      <Navbar onShowPopup={() => setShowPopup(true)} />
      <Hero />
      <StatsBar />
      <LatestRequirements />
      <Capabilities />
      <Industries />
      <VerifiedManufacturers />
      <HowItWorks />
      <ManufacturerCTA />
      <Resources />
      <CTASection />
      <LogisticsBanner />
      <Footer />
    </>
  );
}
