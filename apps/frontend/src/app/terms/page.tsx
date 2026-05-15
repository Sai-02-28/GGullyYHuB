'use client';
import Link from 'next/link';
export default function TermsPage() {
  return (
    <div style={{ background:'#F8F9FC', minHeight:'100vh' }}>
      <div style={{ background:'#0B1D3A', padding:'60px 0' }}><div className="container text-center"><h1 className="text-4xl font-black text-white mb-3">Terms of Service</h1><p style={{ color:'rgba(255,255,255,.6)' }}>Last updated: January 1, 2025</p></div></div>
      <div className="container py-16 max-w-3xl mx-auto space-y-8">
        {[
          { title:'1. Acceptance of Terms', content:'By accessing and using GullyHub, you accept and agree to be bound by the terms and provisions of this agreement. Additionally, when using GullyHub\'s services, you shall be subject to any posted guidelines or rules applicable to such services.' },
          { title:'2. Services Provided', content:'GullyHub provides a B2B manufacturing marketplace connecting buyers with verified manufacturers. We facilitate the connection but are not party to any transaction between buyers and manufacturers.' },
          { title:'3. User Accounts', content:'Users must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.' },
          { title:'4. Manufacturer Verification', content:'GullyHub conducts verification checks on manufacturers but does not guarantee the quality, safety, or legality of products or services listed. Buyers should conduct their own due diligence.' },
          { title:'5. Prohibited Activities', content:'Users may not engage in fraudulent activities, post false information, harass other users, or violate any applicable laws. GullyHub reserves the right to terminate accounts that violate these terms.' },
          { title:'6. Limitation of Liability', content:'GullyHub shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.' },
        ].map(s => (
          <div key={s.title} className="bg-white rounded-none p-6" style={{ border:'1px solid #EEF1F6' }}>
            <h2 className="font-bold text-lg mb-3" style={{ color:'#0B1D3A' }}>{s.title}</h2>
            <p className="text-sm leading-relaxed" style={{ color:'#5A6680' }}>{s.content}</p>
          </div>
        ))}
        <div className="text-center"><Link href="/" className="btn btn-primary">← Back to Home</Link></div>
      </div>
    </div>
  );
}
