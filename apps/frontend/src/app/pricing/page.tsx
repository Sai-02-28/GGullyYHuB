import Link from 'next/link';
import { CheckCircle2, Shield } from 'lucide-react';

export const metadata = { title: 'Pricing Plans — GullyHub' };

const PLANS = [
  {
    name: 'Free Listing', price: '₹0', period: '/year', highlight: false, badge: '',
    color: '#6B7280', bg: '#F9FAFB',
    tagline: 'Start your online presence for small manufacturers',
    features: ['Basic Company Profile', 'Up to 2 Categories', 'Receive 5 Buy Leads/week', 'Email Notifications', 'GullyHub Verified Badge'],
    missing: ['TrustSeal Badge', 'Priority in Search Results', 'Unlimited Categories', 'Direct Chat with Buyers', 'Video Factory Tour', 'Dedicated Account Manager'],
    cta: 'Get Started →', href: '/profile',
  },
  {
    name: 'Gold Supplier', price: '₹14,999', period: '/year', highlight: true, badge: 'MOST POPULAR',
    color: '#F59E0B', bg: '#FFFBEB',
    tagline: 'For growing manufacturers ready to scale revenue',
    features: ['Verified "Gold" Badge', 'Priority in Search Results', 'Unlimited Lead Access', '10 Manufacturing Categories', 'Direct Chat with Buyers', 'Factory Capability Showcase', 'Phone Support', 'GST & PAN Verified Badge'],
    missing: ['Platinum TrustSeal', 'Top #1 Search Ranking', 'Video Factory Tour', 'API Access', '24/7 Priority Support'],
    cta: 'Upgrade to Gold →', href: '/profile?plan=gold',
  },
  {
    name: 'Platinum Elite', price: '₹29,999', period: '/year', highlight: false, badge: 'ENTERPRISE',
    color: '#7C3AED', bg: '#F5F3FF',
    tagline: 'For large manufacturers wanting market dominance',
    features: ['Platinum TrustSeal', 'Top #1 Search Ranking', 'Dedicated Account Manager', 'RFQ Pre-matching Engine', 'Unlimited Categories', 'Video Factory Tour', 'API Access', '24/7 Priority Support', 'Custom Microsite', 'Export Lead Access (International)'],
    missing: [],
    cta: 'Go Platinum →', href: '/profile?plan=platinum',
  },
];

const STATS = [
  { value: '5,000+', label: 'Verified Suppliers' },
  { value: '100+', label: 'Industries' },
  { value: '1M+', label: 'Buyer Enquiries' },
  { value: '4.9/5', label: 'Average Rating' },
];

export default function PricingPage() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', background: '#F8F9FC', minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{ background: '#0B1D3A', height: 64, padding: '0 80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, color: '#0B1D3A' }}>G</div>
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 20 }}>GullyHub</span>
        </Link>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Link href="/manufacturers" style={{ color: 'rgba(255,255,255,.7)', fontSize: 14, textDecoration: 'none' }}>Browse Suppliers</Link>
          <Link href="/rfq" style={{ color: 'rgba(255,255,255,.7)', fontSize: 14, textDecoration: 'none' }}>Post RFQ</Link>
          <Link href="/auth/login" style={{ background: '#F5A623', color: '#0B1D3A', padding: '8px 20px', borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B1D3A 0%, #1A3157 100%)', padding: '72px 80px 80px', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'rgba(245,166,35,.15)', border: '1px solid rgba(245,166,35,.3)', borderRadius: 20, padding: '6px 16px', fontSize: 12, color: '#F5A623', fontWeight: 700, marginBottom: 20, letterSpacing: '.06em' }}>
          PRICING PLANS
        </div>
        <h1 style={{ fontSize: 48, fontWeight: 900, color: '#fff', marginBottom: 16, lineHeight: 1.15 }}>
          Choose Your Growth Plan
        </h1>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,.65)', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
          Join 5,000+ verified manufacturers. Select a plan that fits your business goals and start receiving high-intent leads today.
        </p>
      </div>

      {/* Plans */}
      <div style={{ maxWidth: 1100, margin: '-40px auto 0', padding: '0 40px', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {PLANS.map(plan => (
            <div key={plan.name} style={{
              background: '#fff', borderRadius: 20,
              border: plan.highlight ? '2.5px solid #F5A623' : '1px solid #EEF1F6',
              overflow: 'hidden', position: 'relative',
              boxShadow: plan.highlight ? '0 12px 48px rgba(245,166,35,.2)' : '0 4px 16px rgba(11,29,58,.06)',
              transform: plan.highlight ? 'scale(1.04)' : 'none',
            }}>
              {plan.badge && (
                <div style={{ background: plan.highlight ? '#F5A623' : plan.color, color: plan.highlight ? '#0B1D3A' : '#fff', textAlign: 'center', padding: '7px', fontSize: 11, fontWeight: 800, letterSpacing: '.08em' }}>
                  {plan.badge}
                </div>
              )}
              <div style={{ padding: 28 }}>
                <div style={{ marginBottom: 20 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0B1D3A', marginBottom: 6 }}>{plan.name}</h2>
                  <p style={{ fontSize: 12, color: '#9AA3B5', lineHeight: 1.5 }}>{plan.tagline}</p>
                </div>
                <div style={{ marginBottom: 24 }}>
                  <span style={{ fontSize: 34, fontWeight: 900, color: plan.highlight ? '#F5A623' : '#0B1D3A' }}>{plan.price}</span>
                  <span style={{ fontSize: 13, color: '#9AA3B5', marginLeft: 4 }}>{plan.period}</span>
                </div>
                <Link href={plan.href} style={{
                  display: 'block', textAlign: 'center', padding: '12px 20px', borderRadius: 10,
                  fontSize: 14, fontWeight: 700, textDecoration: 'none', marginBottom: 24,
                  background: plan.highlight ? '#F5A623' : '#F8F9FC',
                  color: plan.highlight ? '#0B1D3A' : '#0B1D3A',
                  border: plan.highlight ? 'none' : '1.5px solid #EEF1F6',
                }}>
                  {plan.cta}
                </Link>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#0B1D3A', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12 }}>Included Features</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {plan.features.map(f => (
                      <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#5A6680' }}>
                        <CheckCircle2 size={14} color="#10B981" style={{ flexShrink: 0, marginTop: 1 }} /> {f}
                      </div>
                    ))}
                    {plan.missing.map(f => (
                      <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: '#D8DDE8', textDecoration: 'line-through' }}>
                        <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1.5px solid #EEF1F6', flexShrink: 0, marginTop: 1 }} /> {f}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust section */}
      <div style={{ maxWidth: 800, margin: '80px auto 0', padding: '0 40px', textAlign: 'center' }}>
        <Shield size={40} color="#F5A623" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#0B1D3A', marginBottom: 10 }}>
          India's Trusted Manufacturing Network
        </h2>
        <p style={{ fontSize: 14, color: '#9AA3B5', lineHeight: 1.7, marginBottom: 40, maxWidth: 560, margin: '0 auto 40px' }}>
          Every supplier on GullyHub is background-verified. All documents including GST, PAN, and Certifications are manually reviewed by our compliance team.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <div style={{ fontSize: 32, fontWeight: 900, color: '#F5A623', marginBottom: 4 }}>{value}</div>
              <div style={{ fontSize: 13, color: '#9AA3B5' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: '#0B1D3A', marginTop: 80, padding: '40px 80px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 15, color: '#0B1D3A' }}>G</div>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>GullyHub</span>
          </div>
          <p style={{ color: 'rgba(255,255,255,.4)', fontSize: 13, lineHeight: 1.7, maxWidth: 260 }}>
            India's #1 B2B Manufacturing Marketplace. Connecting 5,000+ verified manufacturers with 2M+ buyers.
          </p>
        </div>
        {[
          { title: 'Company', links: [['About Us','/about'],['Careers','/careers'],['Help','/help'],['Privacy','/privacy']] },
          { title: 'For Buyers', links: [['Post Requirement','/rfq'],['Browse Suppliers','/manufacturers'],['How It Works','/help'],['Pricing','/pricing']] },
          { title: 'For Manufacturers', links: [['List Business','/profile'],['Pricing Plans','/listing'],['Support','/help'],['Contact Us','/help']] },
        ].map(({ title, links }) => (
          <div key={title}>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 13, marginBottom: 16 }}>{title}</p>
            {links.map(([l, h]) => <div key={l}><Link href={h} style={{ color: 'rgba(255,255,255,.4)', fontSize: 12, textDecoration: 'none', display: 'block', marginBottom: 8 }}>{l}</Link></div>)}
          </div>
        ))}
      </footer>
    </div>
  );
}
