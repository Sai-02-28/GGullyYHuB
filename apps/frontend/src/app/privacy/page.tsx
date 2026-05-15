'use client';
import Link from 'next/link';
export default function PrivacyPage() {
  return (
    <div style={{ background:'#F8F9FC', minHeight:'100vh' }}>
      <div style={{ background:'#0B1D3A', padding:'60px 0' }}><div className="container text-center"><h1 className="text-4xl font-black text-white mb-3">Privacy Policy</h1><p style={{ color:'rgba(255,255,255,.6)' }}>Last updated: January 1, 2025</p></div></div>
      <div className="container py-16 max-w-3xl mx-auto space-y-8">
        {[
          { title:'Information We Collect', content:'We collect information you provide directly to us, such as when you create an account, post a requirement, or contact us for support. This includes name, email address, phone number, company details, and manufacturing specifications.' },
          { title:'How We Use Your Information', content:'We use the information we collect to provide and improve our services, match buyers with appropriate manufacturers, send notifications about your enquiries, and communicate updates about our platform.' },
          { title:'Information Sharing', content:'We do not sell your personal information. We share your information only with manufacturers when you submit an RFQ (to the extent necessary for them to respond), and with service providers who assist us in operating our platform.' },
          { title:'Data Security', content:'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.' },
          { title:'Your Rights', content:'You have the right to access, update, or delete your personal information. You may also opt out of marketing communications at any time. Contact us at hello@gullysales.com to exercise these rights.' },
          { title:'Contact Us', content:'For privacy-related questions, please contact our Privacy Team at hello@gullysales.com or call +91-8095858589.' },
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
