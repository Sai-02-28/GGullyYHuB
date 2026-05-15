'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Building2, CreditCard, MessageSquare, Shield, HelpCircle, FileText, ArrowRight, Phone, Mail, ChevronRight, Clock } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const topics = [
  { icon: ShoppingBag, emoji: '🛒', title: 'Buying on GullyHub', desc: 'Find and get quotes from suppliers', color: '#F5A623',
    items: ['How to Post an RFQ', 'Finding the Right Supplier', 'Understanding Quotes', 'Payment Protection', 'Order Tracking'] },
  { icon: Building2, emoji: '🏭', title: 'Selling on GullyHub', desc: 'List products and connect with buyers', color: '#2ECC71',
    items: ['How to List Your Business', 'Managing Your Profile', 'Responding to RFQs', 'Growing Your Business', 'Seller Verification'] },
  { icon: CreditCard, emoji: '💳', title: 'Payment Related', desc: 'Handle transactions and resolve issues', color: '#00BCD4',
    items: ['Payment Methods', 'Secure Transactions', 'Refund Policy', 'Invoice Management', 'Payment Disputes'] },
  { icon: MessageSquare, emoji: '💬', title: 'Communication & Support', desc: 'Resolve queries and connect', color: '#E91E63',
    items: ['Messaging Suppliers', 'Support Tickets', 'Live Chat Guide', 'Response Times', 'Contact Methods'] },
  { icon: Shield, emoji: '🔒', title: 'Policies & Guidelines', desc: 'Understand platform rules', color: '#7C3AED',
    items: ['Terms of Service', 'Privacy Policy', 'Supplier Code of Conduct', 'Buyer Protection', 'Dispute Resolution'] },
  { icon: FileText, emoji: '📋', title: 'Account & Privacy', desc: 'Manage your account details', color: '#0B1D3A',
    items: ['Account Settings', 'Privacy Controls', 'Data Security', 'Profile Management', 'Delete Account'] },
];

const faqs = [
  { q: 'How do I post a requirement on GullyHub?', a: 'Click "Post Your Requirement" button, fill in product details, quantity, and category. Our system automatically matches you with verified manufacturers within minutes.' },
  { q: 'Are all manufacturers verified?', a: 'Yes. Every manufacturer undergoes thorough verification including business documentation, capability assessment, GST verification, and quality certifications before listing.' },
  { q: 'How long does it take to receive quotes?', a: 'Most buyers receive their first quote within 2-4 hours. We guarantee quotes within 24 hours from matched manufacturers.' },
  { q: 'Is it free to post a requirement?', a: 'Absolutely! Posting requirements is completely free for buyers. There are no hidden charges or subscription fees for buyers.' },
  { q: 'How do I list my manufacturing business?', a: 'Click "List Your Business", fill in your company details, manufacturing capabilities, and certifications. Our team reviews and approves within 24 hours.' },
  { q: 'How does payment protection work?', a: 'GullyHub facilitates secure escrow payments. Funds are released to manufacturers only after you confirm satisfactory delivery, protecting both parties.' },
];

function HelpContent() {
  const [search, setSearch] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,#0B1D3A,#1A3157)', padding: '60px 0 40px' }}>
        <div className="container text-center">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
             <Logo size={40} light />
             <div style={{ color: '#F5A623', fontSize: 10, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase' }}>Knowledge Matrix</div>
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Maximize Your Production Pipeline</h1>
          <p className="mb-8" style={{ color: 'rgba(255,255,255,.6)' }}>Search our help center or browse topics below</p>
          <div className="search-wrap max-w-lg mx-auto">
            <Search className="search-icon w-5 h-5" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search using keywords..."
              className="inp py-4 text-base w-full" style={{ borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,.2)' }} />
          </div>
          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <span className="text-sm" style={{ color: 'rgba(255,255,255,.5)' }}>Explore support articles:</span>
            {['How to Register?', 'Post an RFQ', 'Verify Suppliers', 'Resolve Disputes'].map(l => (
              <button key={l} className="text-sm px-3 py-1.5 rounded-full transition-all hover:bg-orange-400"
                style={{ background: 'rgba(245,166,35,.2)', border: '1px solid rgba(245,166,35,.4)', color: '#F5A623' }}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-12">
        {/* Topic Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {topics.map(t => (
            <div key={t.title} className="card group cursor-pointer">
              <div className="text-4xl mb-3">{t.emoji}</div>
              <h3 className="font-bold text-lg mb-1 group-hover:text-orange-500 transition-colors" style={{ color: '#0B1D3A' }}>{t.title}</h3>
              <p className="text-sm mb-4" style={{ color: '#9AA3B5' }}>{t.desc}</p>
              <ul className="space-y-1.5">
                {t.items.map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-orange-500 hover:underline cursor-pointer transition-colors">
                    <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-center mb-8" style={{ color: '#0B1D3A' }}>Frequently Asked Questions</h2>
          <div className="space-y-3">
            {(search ? filteredFaqs : faqs).map((faq, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.06)' }}>
                <button className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors hover:bg-orange-50"
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}>
                  <span className="font-semibold pr-4" style={{ color: '#0B1D3A' }}>{faq.q}</span>
                  <ChevronRight className="w-4 h-4 flex-shrink-0 transition-transform" style={{ color: '#F5A623', transform: activeFaq === i ? 'rotate(90deg)' : 'none' }} />
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-4 text-sm leading-relaxed" style={{ color: '#5A6680' }}>{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact section */}
        <div className="rounded-2xl p-8 text-center" style={{ background: '#0B1D3A' }}>
          <h2 className="text-2xl font-bold text-white mb-2">We are here to help you!</h2>
          <p className="mb-8" style={{ color: 'rgba(255,255,255,.6)' }}>Can't find what you're looking for? Contact us directly</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <a href="https://wa.me/918095858589" target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 px-5 py-4 rounded-xl font-bold text-sm transition-all hover:-translate-y-1"
              style={{ background: '#25D366', color: 'white' }}>
              <span className="text-xl">📱</span>
              <div className="text-left">
                <div>WhatsApp</div>
                <div className="text-xs opacity-80">+91-8095858589</div>
              </div>
            </a>
            <a href="mailto:hello@gullysales.com"
              className="flex items-center justify-center gap-3 px-5 py-4 rounded-xl font-bold text-sm transition-all hover:-translate-y-1"
              style={{ background: 'rgba(245,166,35,.2)', border: '1px solid rgba(245,166,35,.4)', color: '#F5A623' }}>
              <Mail className="w-5 h-5" />
              <div className="text-left">
                <div>Email Us</div>
                <div className="text-xs opacity-80">hello@gullysales.com</div>
              </div>
            </a>
            <a href="tel:+918095858589"
              className="flex items-center justify-center gap-3 px-5 py-4 rounded-xl font-bold text-sm transition-all hover:-translate-y-1"
              style={{ background: 'rgba(0,188,212,.2)', border: '1px solid rgba(0,188,212,.4)', color: '#00BCD4' }}>
              <Phone className="w-5 h-5" />
              <div className="text-left">
                <div>Call Us</div>
                <div className="text-xs opacity-80">+91-8095858589</div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HelpPage() {
  return (
    <Suspense fallback={<BrandedLoader message="INITIALIZING KNOWLEDGE MATRIX..." />}>
      <HelpContent />
    </Suspense>
  );
}
