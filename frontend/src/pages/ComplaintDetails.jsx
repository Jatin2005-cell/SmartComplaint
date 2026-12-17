import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { getComplaint, updateComplaintStatus } from '../services/complaints';
import { ConfirmDialog, ErrorState, STATUSES, SeverityBadge, Skeleton, StatusBadge, fmtDate, pretty } from '../components/ui';
import { dept } from '../components/ComplaintRow';

const CONSEQUENTIAL = ['RESOLVED', 'REJECTED', 'ESCALATED'];

export default function ComplaintDetails() {
  const { id } = useParams();
  const { isStaffSide } = useAuth();
  const [c, setC] = useState(null);
  const [error, setError] = useState('');
  const [next, setNext] = useState('');
  const [comment, setComment] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    return getComplaint(id).then(setC).catch((e) => setError(e.userMessage || e.message));
  }, [id]);
  useEffect(() => { setC(null); load(); }, [load]);

  const apply = async () => {
    setBusy(true);
    try {
      await updateComplaintStatus(id, next, comment.trim());
      toast.success(`Status changed to ${pretty(next)}`);
      setConfirm(false); setNext(''); setComment('');
      await load();
    } catch (e) { toast.error(e.userMessage || e.message); setConfirm(false); }
    finally { setBusy(false); }
  };
  const startUpdate = () => (CONSEQUENTIAL.includes(next) ? setConfirm(true) : apply());

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!c) return <Skeleton rows={3} />;

  const history = c.status_history ?? c.history ?? c.complaint_status_history ?? null;
  const facts = [['Category', c.category], ['Priority score', c.priority_score], ['Department', dept(c)], ['Submitted', fmtDate(c.created_at)], ['Resolved', c.resolved_at ? fmtDate(c.resolved_at) : null]];

  return (
    <div className="space-y-5">
      <Link to="/complaints" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"><ArrowLeft className="h-4 w-4" />Back to complaints</Link>
      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 flex-1 text-xl font-semibold text-slate-900 [overflow-wrap:anywhere]">{c.title}</h1>
          <div className="flex gap-2"><SeverityBadge severity={c.severity} /><StatusBadge status={c.status} /></div>
        </div>
        <p className="mt-1 break-all text-xs text-slate-400">ID {c.id}</p>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]">{c.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
          {facts.map(([k, v]) => <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v ?? '—'}</dd></div>)}
        </dl>
        <p className="mt-4 text-xs text-slate-500">Category and severity are set by an automated rules-based check and may be corrected by staff.</p>
      </div>

      {isStaffSide && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card space-y-3 p-5">
            <h2 className="font-semibold">Update status</h2>
            <select aria-label="New status" className="input" value={next} onChange={(e) => setNext(e.target.value)}>
              <option value="">Choose a status</option>{STATUSES.filter((s) => s !== c.status).map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
            </select>
            <textarea aria-label="Comment" placeholder="Comment (optional)" rows={2} className="input" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn-primary" disabled={!next || busy} onClick={startUpdate}>Update status</button>
          </div>
          <div className="card p-5">
            <h2 className="font-semibold">Assignment</h2>
            <p className="mt-2 text-sm text-slate-500">Assigning is unavailable until the backend provides a list of eligible staff and a confirmed request format for <code>POST /api/staff/complaints/:id/assign</code>.</p>
            <button className="btn-ghost mt-3" disabled>Assign complaint</button>
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="font-semibold">Status history</h2>
        {!history ? <p className="mt-2 text-sm text-slate-500">History isn’t returned by the complaint endpoint yet, so none can be shown.</p>
          : history.length === 0 ? <p className="mt-2 text-sm text-slate-500">No status changes recorded.</p> : (
          <ol className="mt-4 border-l-2 border-slate-200 pl-5">
            {history.map((h, i) => (
              <li key={h.id ?? i} className="relative pb-5 last:pb-0">
                <span className="absolute -left-[1.78rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-indigo-500" />
                <div className="flex flex-wrap items-center gap-2"><StatusBadge status={h.status ?? h.new_status} /><span className="text-xs text-slate-500">{fmtDate(h.created_at ?? h.changed_at)}</span></div>
                {(h.comment ?? h.note) && <p className="mt-1 text-sm text-slate-600">{h.comment ?? h.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>

      <ConfirmDialog open={confirm} title={`Mark as ${pretty(next)}?`} confirmLabel="Confirm" busy={busy} onConfirm={apply} onCancel={() => setConfirm(false)}>
        This changes the status the student sees. Make sure it’s correct before continuing.
      </ConfirmDialog>
    </div>
  );
}
