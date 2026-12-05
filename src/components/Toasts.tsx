import { useUi } from '../lib/ui';

export function Toasts() {
  const toasts = useUi((s) => s.toasts);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.emoji && <span className="toast-emoji">{t.emoji}</span>}
          {t.text}
        </div>
      ))}
    </div>
  );
}
