'use client';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, TrendingUp, Eye, Globe, BarChart2, Award, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';

export default function ListingPage() {
  const router = useRouter();
  const plans = [
    { name: 'Basic', price: 'Free', period: 'Forever', color: '#0B1D3A', features: ['Company profile page', 'Up to 5 product listings', 'Basic enquiry notifications', 'Email support', 'Public visibility'] },
    { name: 'Professional', price: '₹4,999', period: 'per month', color: '#F5A623', featured: true, features: ['Everything in Basic', 'Unlimited product listings', 'Priority placement in search', 'Lead management dashboard', 'Analytics & performance tracking', 'Dedicated account manager', 'Priority customer support'] },
    { name: 'Enterprise', price: '₹12,999', period: 'per month', color: '#0B1D3A', features: ['Everything in Professional', 'Custom branded profile', 'API access', 'Bulk enquiry management', 'Multi-location support', 'White-glove onboarding', '24/7 phone support'] },
  ];

  const benefits = [
    { icon: TrendingUp, title: 'Receive Buyer Enquiries', desc: 'Get matched with active buyers specifically looking for your manufacturing capabilities. Our AI engine connects the right buyer with the right supplier.', color: '#F5A623' },
    { icon: Eye, title: 'Increase Your Visibility', desc: 'Showcase your capabilities to thousands of businesses searching for manufacturing partners daily. Premium placement means more eyeballs on your business.', color: '#2ECC71' },
    { icon: Globe, title: 'Expand Your Reach Nationally', desc: 'Break geographic barriers. Connect with buyers from Mumbai to Chennai, Delhi to Bangalore — without needing a physical presence.', color: '#00BCD4' },
    { icon: BarChart2, title: 'Analytics & Performance', desc: 'Track your profile views, enquiry rates, quote acceptance ratios, and revenue attribution. Data-driven insights to grow your business.', color: '#E91E63' },
    { icon: Award, title: 'Verified Seller Badge', desc: 'Stand out with our trusted verification badge. Buyers prefer verified suppliers — our badge increases your inquiry rate by 3x.', color: '#7C3AED' },
    { icon: Star, title: 'Success Stories & Portfolio', desc: 'Showcase your best work. Add case studies, certifications, and client testimonials to build credibility with potential buyers.', color: '#F59E0B' },
  ];

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      <Navbar />
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#0B1D3A,#1A3157)', padding: '60px 0' }}>
        <div className="container text-center">
          <span className="inline-block text-xs font-bold px-3 py-1.5 rounded-none mb-4" style={{ background: 'rgba(245,166,35,.2)', border: '1px solid rgba(245,166,35,.4)', color: '#F5A623' }}>
            For Manufacturers
          </span>
          <h1 className="text-4xl font-black text-white mb-4">Learn More About Listing<br />Your Manufacturing Business</h1>
          <p className="text-lg max-w-2xl mx-auto mb-8" style={{ color: 'rgba(255,255,255,.65)' }}>
            Join 5,000+ manufacturers who are growing their business by connecting with qualified buyers on GullyHub. Increase your quote volume by an average of 40%.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => router.push('/profile')} className="btn btn-primary btn-lg">
              Create Your Profile — Free! <ArrowRight className="w-4 h-4" />
            </button>
            <a href="tel:+918095858589" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,.3)', color: 'white' }}>
              📞 Talk to Us
            </a>
          </div>
        </div>
      </div>

      <div className="container py-16">
        {/* Benefits */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3" style={{ color: '#0B1D3A' }}>Why List on GullyHub?</h2>
          <p style={{ color: '#9AA3B5' }}>Everything you need to grow your manufacturing business</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {benefits.map(b => (
            <div key={b.title} className="card group">
              <div className="w-10 h-10 rounded-none flex items-center justify-center mb-4 transition-all group-hover:scale-110"
                style={{ background: `${b.color}15`, border: `1px solid ${b.color}25` }}>
                <b.icon className="w-5 h-5" style={{ color: b.color }} />
              </div>
              <h3 className="font-bold mb-2" style={{ color: '#0B1D3A' }}>{b.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: '#9AA3B5' }}>{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3" style={{ color: '#0B1D3A' }}>Simple, Transparent Pricing</h2>
          <p style={{ color: '#9AA3B5' }}>Start free. Upgrade when you're ready.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          {plans.map(p => (
            <div key={p.name} className={`rounded-none p-7 relative ${p.featured ? '' : ''}`}
              style={{
                background: p.featured ? '#0B1D3A' : 'white',
                border: p.featured ? `2px solid #F5A623` : '1px solid #EEF1F6',
                boxShadow: p.featured ? '0 16px 56px rgba(245,166,35,.25)' : '0 4px 16px rgba(11,29,58,.08)',
                transform: p.featured ? 'scale(1.03)' : 'none',
              }}>
              {p.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-none text-xs font-black" style={{ background: '#F5A623', color: '#0B1D3A' }}>
                  MOST POPULAR
                </div>
              )}
              <h3 className="font-bold text-lg mb-1" style={{ color: p.featured ? '#F5A623' : '#0B1D3A' }}>{p.name}</h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl font-black" style={{ color: p.featured ? 'white' : '#0B1D3A' }}>{p.price}</span>
                <span className="text-sm" style={{ color: p.featured ? 'rgba(255,255,255,.5)' : '#9AA3B5' }}>{p.period}</span>
              </div>
              <div className="h-px mb-5" style={{ background: p.featured ? 'rgba(255,255,255,.15)' : '#EEF1F6' }} />
              <ul className="space-y-2.5 mb-7">
                {p.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm" style={{ color: p.featured ? 'rgba(255,255,255,.8)' : '#5A6680' }}>
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: p.featured ? '#F5A623' : '#2ECC71' }} />
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => router.push('/profile')}
                className="btn w-full" style={{ background: p.featured ? '#F5A623' : '#0B1D3A', color: p.featured ? '#0B1D3A' : 'white', padding: '12px' }}>
                {p.price === 'Free' ? 'Get Started Free' : 'Start Trial'}
              </button>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>What Our Manufacturers Say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { name: 'Vikram Singh', co: 'Precision Tools & Dies, Faridabad', text: 'GullyHub increased our RFQ volume by 60% in just 3 months. The quality of buyers is excellent.', rating: 5 },
            { name: 'Priya Sharma', co: 'Advanced CNC Solutions, Bangalore', text: 'We landed a ₹50L order from a buyer we never would have reached otherwise. The platform pays for itself.', rating: 5 },
            { name: 'Amit Patel', co: 'GreenPack Industries, Ahmedabad', text: 'The verification badge gives buyers confidence. Our response rate increased dramatically after getting verified.', rating: 5 },
          ].map(t => (
            <div key={t.name} className="card">
              <div className="flex gap-0.5 mb-3">
                {Array(t.rating).fill(0).map((_, i) => <Star key={i} className="w-4 h-4" style={{ color: '#F5A623', fill: '#F5A623' }} />)}
              </div>
              <p className="text-sm leading-relaxed mb-4 italic" style={{ color: '#5A6680' }}>"{t.text}"</p>
              <div>
                <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{t.name}</p>
                <p className="text-xs" style={{ color: '#9AA3B5' }}>{t.co}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
