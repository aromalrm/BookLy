import { useToasts } from '../lib/ui';

export function Toasts() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.icon && <span>{t.icon}</span>}
          {t.text}
        </div>
      ))}
    </div>
  );
}
