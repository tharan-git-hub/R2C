import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();
let idCounter = 0;

function ToastItem({ toast, onDismiss }) {
  const variants = {
    success: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600/30',
    error: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-600/30',
    info: 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700',
  };
  const icons = { success: <CheckCircle2 size={15} />, error: <AlertCircle size={15} />, info: <Info size={15} /> };
  return (
    <div role="status" className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg animate-fade-in ${variants[toast.variant] || variants.info}`}>
      {icons[toast.variant] || icons.info}
      <span className="flex-1">{toast.message}</span>
      <button onClick={() => onDismiss(toast.id)} aria-label="Dismiss" className="opacity-70 hover:opacity-100"><X size={13} /></button>
    </div>
  );
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => { const t = timers.current.get(id); if (t) { clearTimeout(t); timers.current.delete(id); } setToasts(p => p.filter(x => x.id !== id)); }, []);
  const show = useCallback((msg, variant = 'info', duration = 3000) => { const id = ++idCounter; setToasts(p => [...p.slice(-3), { id, message: msg, variant }]); const t = setTimeout(() => dismiss(id), duration); timers.current.set(id, t); return id; }, [dismiss]);

  useEffect(() => () => { for (const t of timers.current.values()) clearTimeout(t); timers.current.clear(); }, []);

  return <ToastContext.Provider value={{ show, dismiss }}>{children}<div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-xs flex-col gap-2">{toasts.map(t => <ToastItem key={t.id} toast={t} onDismiss={dismiss} />)}</div></ToastContext.Provider>;
};

export const useToast = () => { const c = useContext(ToastContext); if (!c) throw new Error('useToast must be used within ToastProvider'); return c; };