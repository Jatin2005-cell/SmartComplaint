import { useEffect, useRef } from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';

const STATUS_STYLES = {
  OPEN: 'bg-slate-100 text-slate-700', AI_CLASSIFIED: 'bg-sky-50 text-sky-700', QUEUED: 'bg-amber-50 text-amber-700',
  ASSIGNED: 'bg-violet-50 text-violet-700', IN_PROGRESS: 'bg-indigo-50 text-indigo-700', RESOLVED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-rose-50 text-rose-700', ESCALATED: 'bg-orange-50 text-orange-700',
};
export const STATUSES = Object.keys(STATUS_STYLES);
const SEVERITY_STYLES = { low: 'text-emerald-700 bg-emerald-50', medium: 'text-amber-700 bg-amber-50', high: 'text-orange-700 bg-orange-50', critical: 'text-rose-700 bg-rose-50' };
const pretty = (s) => (s ? String(s).replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '—');

export const StatusBadge = ({ status }) => (
  <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-600'}`}>{pretty(status)}</span>
);
export const SeverityBadge = ({ severity }) => (
  <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLES[String(severity).toLowerCase()] || 'bg-slate-100 text-slate-600'}`}>{pretty(severity)}</span>
);
export const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export { pretty };

export const Skeleton = ({ rows = 4 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200/70" />)}
  </div>
);

export const EmptyState = ({ title, text, action }) => (
  <div className="card flex flex-col items-center px-6 py-12 text-center">
    <Inbox className="mb-3 h-9 w-9 text-slate-300" />
    <h3 className="font-semibold text-slate-800">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div role="alert" className="card flex flex-col items-center border-rose-200 px-6 py-10 text-center">
    <AlertTriangle className="mb-3 h-8 w-8 text-rose-500" />
    <p className="max-w-md text-sm text-slate-700">{message}</p>
    {onRetry && <button className="btn-ghost mt-4" onClick={onRetry}>Try again</button>}
  </div>
);

export function Field({ label, hint, error, id, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function ConfirmDialog({ open, title, children, confirmLabel, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onCancel={onCancel} className="w-[92vw] max-w-md rounded-xl p-0 backdrop:bg-slate-900/40">
      <div className="p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-2 text-sm text-slate-600">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="btn-primary" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
