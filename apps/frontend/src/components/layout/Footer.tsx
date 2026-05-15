'use client';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  const footerCols = [
    { title: 'Company', links: [{ l: 'About Us', h: '/about' }, { l: 'Careers', h: '/careers' }, { l: 'Press & Media', h: '/about' }, { l: 'Partners', h: '/about' }, { l: 'Blog & News', h: '/resources' }] },
    { title: 'For Buyers', links: [{ l: 'Post Requirement', h: '/rfq' }, { l: 'Browse Categories', h: '/manufacturers' }, { l: 'Find Manufacturers', h: '/manufacturers' }, { l: 'How It Works', h: '/#how-it-works' }, { l: 'View All RFQs', h: '/rfq' }] },
    { title: 'For Manufacturers', links: [{ l: 'List Your Business', h: '/profile' }, { l: 'Pricing Plans', h: '/listing' }, { l: 'Learn More About Listing', h: '/listing' }, { l: 'Success Stories', h: '/resources' }, { l: 'Partner Program', h: '/listing' }] },
    { title: 'Support & Legal', links: [{ l: 'Help Center', h: '/help' }, { l: 'Contact Support', h: '/help' }, { l: "FAQ's", h: '/help' }, { l: 'Terms of Service', h: '/terms' }, { l: 'Privacy Policy', h: '/privacy' }] },
  ];
  return (
    <footer className="footer">
      <div className="container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-10 mb-12">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <Logo size="lg" light />
              <div style={{ borderLeft: '1px solid rgba(255,255,255,.1)', paddingLeft: 12 }}>
                <p className="font-bold text-white leading-tight">GullyHub</p>
                <p className="text-xs font-bold" style={{ color: '#F5A623' }}>Manufacturing Marketplace</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#64748B' }}>India's most comprehensive B2B manufacturing marketplace. Connecting buyers with verified manufacturers since 2024.</p>
            <div className="space-y-2">
              <p className="text-xs" style={{ color: '#64748B' }}>📍 #257, 3rd Floor, Sri Nanjundeshwara Complex,<br />Nagarbhavi 8th Block, Bengaluru - 560072</p>
              <p className="text-xs" style={{ color: '#64748B' }}>📞 <a href="tel:+918095858589" style={{ color: '#F5A623', fontWeight: 600 }}>+91-8095858589</a></p>
              <p className="text-xs" style={{ color: '#64748B' }}>✉️ <a href="mailto:hello@gullysales.com" style={{ color: '#F5A623', fontWeight: 600 }}>hello@gullysales.com</a></p>
            </div>
            {/* Social */}
            <div className="flex gap-2 mt-4">
              {[
                { label: 'LinkedIn', icon: '💼', href: 'https://linkedin.com' },
                { label: 'Twitter', icon: '🐦', href: 'https://twitter.com' },
                { label: 'Facebook', icon: '📘', href: 'https://facebook.com' },
              ].map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-none flex items-center justify-center transition-all hover:scale-110"
                  style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.1)' }}
                  title={s.label}>{s.icon}</a>
              ))}
            </div>
          </div>
          {footerCols.map(col => (
            <div key={col.title}>
              <p className="footer-head">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map(({ l, h }) => (
                  <li key={l}><Link href={h} className="text-sm transition-colors hover:text-orange-400" style={{ color: '#64748B' }}>{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="divider mb-6" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs" style={{ color: '#334155' }}>© 2024 Gully Sales Private Limited. All rights reserved. A product of <a href="https://www.gullysales.com" target="_blank" rel="noopener noreferrer" style={{ color: '#F5A623', fontWeight: 600 }}>GullySales</a></p>
          <div className="flex items-center gap-5">
            {[{ l: 'Terms', h: '/terms' }, { l: 'Privacy', h: '/privacy' }, { l: 'Help', h: '/help' }].map(({ l, h }) => (
              <Link key={l} href={h} className="text-xs transition-colors hover:text-orange-400" style={{ color: '#334155' }}>{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
