import { Logo } from './Logo';

export const BrandedLoader = ({ message = 'INITIALIZING MATRIX...' }) => {
  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center gap-6">
      <div className="relative">
        {/* Outer pulse effect */}
        <div className="absolute -inset-4 bg-[#00BCD4]/10 rounded-full animate-ping opacity-25" />
        
        {/* Main Logo with pulse */}
        <div className="relative animate-pulse transform scale-150">
          <Logo />
        </div>
      </div>
      
      <div className="mt-8 flex flex-col items-center gap-2">
        <div className="flex gap-1">
           <div className="w-1 h-1 bg-[#00BCD4] animate-bounce [animation-delay:-0.3s]" />
           <div className="w-1 h-1 bg-[#00BCD4] animate-bounce [animation-delay:-0.15s]" />
           <div className="w-1 h-1 bg-[#00BCD4] animate-bounce" />
        </div>
        <p className="text-[10px] font-black text-[#9AA3B5] uppercase tracking-[0.2em] animate-pulse">
          {message}
        </p>
      </div>
    </div>
  );
};
