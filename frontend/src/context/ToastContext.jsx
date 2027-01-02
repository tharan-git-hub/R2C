import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useTheme } from '../Theme/ThemeContext.jsx';

const ToastContext = createContext();

let toastCounter = 0;

function ToastItem({ toast, isDark, onDismiss }) {
  const styles = {
    success: isDark
      ? 'bg-[#0f1626]/95 border-emerald-500/40 text-emerald-300'
      : 'bg-white border-emerald-300 text-emerald-800',
    error: isDark
      ? 'bg-[#0f1626]/95 border-red-500/40 text-red-300'
      : 'bg-white border-red-300 text-red-800',
    info: isDark
      ? 'bg-[#0f1626]/95 border-[#2d3c5e] text-slate-200'
      : 'bg-white border-gray-300 text-gray-800',
  };

  const icons = {
    success: <CheckCircle2 size={16} className="shrink-0" />,
    error: <AlertCircle size={16} className="shrink-0" />,
    info: <Info size={16} className="shrink-0" />,
  };

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md animate-fade-in ${styles[toast.variant] || styles.info}`}
    >
      {icons[toast.variant] || icons.info}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="opacity-70 transition-opacity hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export const ToastProvider = ({ children }) => {
  const { isDark } = useTheme();
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, variant = 'info', duration = 2800) => {
      toastCounter += 1;
      const id = toastCounter;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      const timer = setTimeout(() => dismiss(id), duration);
      timersRef.current.set(id, timer);
      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-xs flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} isDark={isDark} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
