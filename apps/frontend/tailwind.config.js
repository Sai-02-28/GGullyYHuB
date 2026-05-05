/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'] },
      colors: {
        navy: { DEFAULT: '#0B1D3A', light: '#1A3157', mid: '#243B55', pale: '#E8EDF4' },
        orange: { DEFAULT: '#F5A623', light: '#FFF4DC', mid: '#FECD6A', dark: '#D48A0F' },
        green: '#2ECC71', cyan: '#00BCD4', pink: '#E91E63',
      },
      borderRadius: { sm: '4px', DEFAULT: '8px', md: '10px', lg: '12px', xl: '16px', '2xl': '20px', '3xl': '24px', full: '9999px' },
      boxShadow: {
        orange: '0 4px 20px rgba(245,166,35,.35)',
        card: '0 4px 16px rgba(11,29,58,.12)',
        xl: '0 16px 56px rgba(11,29,58,.2)',
      },
    },
  },
  plugins: [],
};
