import { useToast } from '../../context/ToastContext';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: 'bg-accent-600 text-white',
  error: 'bg-error-600 text-white',
  warning: 'bg-warning-600 text-white',
  info: 'bg-primary-600 text-white',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map(toast => {
        const Icon = icons[toast.type];
        return (
          <div
            key={toast.id}
            className={`${colors[toast.type]} rounded-lg px-4 py-3 shadow-elevated flex items-center gap-3 animate-slide-right`}
          >
            <Icon size={18} />
            <span className="text-sm font-medium flex-1">{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="hover:opacity-70 transition-opacity">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
