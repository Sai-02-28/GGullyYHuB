'use client';

import React from 'react';
import { ShoppingBag, Factory, Truck, X, ArrowRight } from 'lucide-react';
import { Logo } from './Logo';
import { useRouter } from 'next/navigation';

interface RoleCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  onLogin: () => void;
  onSignup: () => void;
}

function RoleCard({ title, description, icon, color, onLogin, onSignup }: RoleCardProps) {
  return (
    <div className="group relative bg-white border border-gray-100 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex flex-col h-full">
      <div 
        className="w-12 h-12 flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
        style={{ background: `${color}15`, color: color }}
      >
        {icon}
      </div>
      
      <h3 className="text-lg font-black text-[#0B1D3A] mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">{description}</p>

      <div className="flex flex-col gap-2">
        <button 
          onClick={onLogin}
          className="w-full py-2.5 px-4 bg-[#0B1D3A] text-white text-xs font-bold transition-all hover:bg-[#1a2e4d] flex items-center justify-center gap-2"
        >
          Login <ArrowRight size={14} />
        </button>
        <button 
          onClick={onSignup}
          className="w-full py-2.5 px-4 border border-gray-200 text-[#0B1D3A] text-xs font-bold transition-all hover:bg-gray-50"
        >
          Join as {title.split(' ')[0]}
        </button>
      </div>
    </div>
  );
}

export function AuthRoleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();

  if (!isOpen) return null;

  const roles = [
    {
      title: 'Buyer',
      description: 'Post requirements, compare quotes, find verified suppliers across India.',
      icon: <ShoppingBag size={24} />,
      color: '#3B82F6',
      onLogin: () => { router.push('/buyer/login'); onClose(); },
      onSignup: () => { router.push('/buyer/register'); onClose(); },
    },
    {
      title: 'Supplier / Manufacturer',
      description: 'Receive real-time enquiries, submit quotes, and grow your manufacturing business.',
      icon: <Factory size={24} />,
      color: '#10B981',
      onLogin: () => { router.push('/supplier/login'); onClose(); },
      onSignup: () => { router.push('/supplier/register'); onClose(); },
    },
    {
      title: 'Logistics Partner',
      description: 'Bid on shipments, manage deliveries, and track your fleet on our network.',
      icon: <Truck size={24} />,
      color: '#06B6D4',
      onLogin: () => { router.push('/logistics/login'); onClose(); },
      onSignup: () => { router.push('/logistics/register'); onClose(); },
    }
  ];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
      {/* Glassmorphism Background */}
      <div 
        className="absolute inset-0 bg-[#0B1D3A]/40 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-5xl bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="bg-[#0B1D3A] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo size={40} light />
            <div className="h-8 w-px bg-white/20" />
            <div>
              <h2 className="text-xl font-black text-white">Welcome back</h2>
              <p className="text-xs text-white/60 font-bold uppercase tracking-widest">India's B2B Marketplace</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-white/60 hover:text-white transition-colors hover:bg-white/10"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 sm:p-12 bg-gray-50/50">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-black text-[#0B1D3A] mb-2">I am signing in as a...</h3>
            <p className="text-sm text-gray-500">Select your portal to continue to your dashboard</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roles.map((role) => (
              <RoleCard key={role.title} {...role} />
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200 text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Secure Enterprise Authentication • GullyHub Platform
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
