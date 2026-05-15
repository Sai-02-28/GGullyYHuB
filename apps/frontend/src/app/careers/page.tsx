'use client';
import Link from 'next/link';
export default function CareersPage() {
  const jobs = [
    { title:'Senior Full-Stack Engineer', dept:'Engineering', type:'Full-time', loc:'Bengaluru / Remote', desc:'Build and scale GullyHub\'s core platform using Next.js, NestJS, and PostgreSQL.' },
    { title:'Product Manager - Marketplace', dept:'Product', type:'Full-time', loc:'Bengaluru', desc:'Own the buyer and seller experience on GullyHub, driving growth and engagement.' },
    { title:'Business Development Manager', dept:'Sales', type:'Full-time', loc:'Mumbai / Delhi', desc:'Onboard manufacturers and drive supply-side growth across India.' },
    { title:'Content & SEO Specialist', dept:'Marketing', type:'Full-time', loc:'Remote', desc:'Create compelling content about manufacturing and B2B procurement for Indian businesses.' },
  ];
  return (
    <div style={{ background:'#F8F9FC', minHeight:'100vh' }}>
      <div style={{ background:'#0B1D3A', padding:'60px 0' }}>
        <div className="container text-center">
          <h1 className="text-4xl font-black text-white mb-3">Careers at GullyHub</h1>
          <p style={{ color:'rgba(255,255,255,.6)' }}>Join us in building India's most trusted manufacturing marketplace</p>
        </div>
      </div>
      <div className="container py-16 max-w-4xl mx-auto">
        <div className="bg-white rounded-none p-8 mb-8" style={{ border:'1px solid #EEF1F6' }}>
          <h2 className="text-2xl font-bold mb-3" style={{ color:'#0B1D3A' }}>Why GullyHub?</h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {[{ icon:'🚀', title:'High Impact', desc:'Work on India\'s manufacturing problem at scale' },{ icon:'🌱', title:'Growth', desc:'Learn fast in a startup environment' },{ icon:'💰', title:'Competitive Pay', desc:'Market-competitive salaries and equity' }].map(b => (
              <div key={b.title} className="text-center p-4 rounded-none" style={{ background:'#F8F9FC' }}>
                <div className="text-3xl mb-2">{b.icon}</div>
                <p className="font-bold text-sm" style={{ color:'#0B1D3A' }}>{b.title}</p>
                <p className="text-xs mt-1" style={{ color:'#9AA3B5' }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-5" style={{ color:'#0B1D3A' }}>Open Positions</h2>
        <div className="space-y-4">
          {jobs.map(j => (
            <div key={j.title} className="bg-white rounded-none p-6" style={{ border:'1px solid #EEF1F6' }}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-lg" style={{ color:'#0B1D3A' }}>{j.title}</h3>
                  <div className="flex gap-2 mt-2">
                    <span className="tag">{j.dept}</span>
                    <span className="tag">{j.type}</span>
                    <span className="tag">{j.loc}</span>
                  </div>
                  <p className="text-sm mt-3" style={{ color:'#5A6680' }}>{j.desc}</p>
                </div>
                <a href="mailto:hello@gullysales.com?subject=Application: {j.title}" className="btn btn-primary btn-sm flex-shrink-0 ml-4">Apply Now</a>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center bg-white rounded-none p-8" style={{ border:'1px solid #EEF1F6' }}>
          <p className="text-lg font-bold mb-2" style={{ color:'#0B1D3A' }}>Don't see a role for you?</p>
          <p className="text-sm mb-4" style={{ color:'#9AA3B5' }}>We're always looking for talented people. Send us your resume!</p>
          <a href="mailto:hello@gullysales.com?subject=Open Application - GullyHub" className="btn btn-primary">Send Your Resume</a>
        </div>
        <div className="text-center mt-8"><Link href="/" className="btn btn-ghost">← Back to Home</Link></div>
      </div>
    </div>
  );
}
