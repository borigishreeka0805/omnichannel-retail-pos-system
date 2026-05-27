import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={`animate-spin text-primary-600 dark:text-primary-400 ${className}`} />;
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950">
      <div className="text-center">
        <LoadingSpinner size={40} />
        <p className="mt-4 text-surface-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}

export function CardLoader() {
  return (
    <div className="card p-8 flex items-center justify-center">
      <LoadingSpinner size={24} />
    </div>
  );
}
