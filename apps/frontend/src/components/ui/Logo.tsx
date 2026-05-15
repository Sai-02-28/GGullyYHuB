'use client';
import React from 'react';

export const Logo = ({ size = 32, showText = true, light = false }: { size?: number | 'sm' | 'md' | 'lg' | 'xl', showText?: boolean, light?: boolean }) => {
  const pixelSize = typeof size === 'number' ? size : { sm: 24, md: 32, lg: 40, xl: 48 }[size] || 32;
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
      <div style={{ height: pixelSize, width: pixelSize, background: '#0B1D3A', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <img 
          src="/gully-logo.jpg" 
          alt="G" 
          onError={(e) => {
            (e.target as any).style.display = 'none';
            (e.target as any).parentElement.innerHTML = `<div style="color:#F5A623; font-weight:900; font-size:${pixelSize * 0.6}px">G</div>`;
          }}
          style={{ height: '100%', width: '100%', objectFit: 'cover' }} 
        />
      </div>
      {showText && (
        <span style={{ 
          fontSize: pixelSize * 0.55, 
          fontWeight: 900, 
          color: light ? '#fff' : '#0B1D3A',
          letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          fontFamily: 'Plus Jakarta Sans, Inter, sans-serif'
        }}>
          Gully<span style={{ color: '#F5A623' }}>Hub</span>
        </span>
      )}
    </div>
  );
};
