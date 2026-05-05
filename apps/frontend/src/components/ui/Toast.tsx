'use client';
import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning';
interface ToastItem { id: string; type: ToastType; message: string; }
interface ToastCtx { toast: (msg: string, type?: ToastType) => void; }

const Ctx = createContext<ToastCtx>({ toast: () => {} });
const icons: Record<ToastType, any> = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
const bcolors: Record<ToastType, string> = { success: '#16A34A', error: '#DC2626', info: '#0891B2', warning: '#D48A0F' };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  }, []);
  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="toast-wrap">
        {toasts.map(t => {
          const Icon = icons[t.type];
          return (
            <div key={t.id} className={`toast toast-${t.type}`}>
              <Icon className="w-4 h-4 flex-shrink-0" style={{ color: bcolors[t.type] }} />
              <span className="flex-1 text-sm font-medium" style={{ color: '#0B1D3A' }}>{t.message}</span>
              <button onClick={() => setToasts(p => p.filter(x => x.id !== t.id))} className="ml-2 opacity-40 hover:opacity-100 transition-opacity">
                <X className="w-3.5 h-3.5" style={{ color: '#0B1D3A' }} />
              </button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
