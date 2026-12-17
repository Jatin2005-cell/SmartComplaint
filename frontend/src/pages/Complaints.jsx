import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyComplaints } from '../services/complaints';
import { getStaffComplaints } from '../services/staff';
import ComplaintRow from '../components/ComplaintRow';
import { EmptyState, ErrorState, STATUSES, Skeleton, pretty } from '../components/ui';

const blank = { q: '', status: '', category: '', severity: '', sort: 'new' };

export default function Complaints() {
  const { isStaffSide } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState(blank);

  const load = useCallback(() => {
    setError(''); setItems(null);
    return (isStaffSide ? getStaffComplaints() : getMyComplaints()).then(setItems).catch((e) => setError(e.userMessage || e.message));
  }, [isStaffSide]);
  useEffect(() => { load(); }, [load]);

  const options = (key) => [...new Set((items || []).map((c) => c[key]).filter(Boolean))];
  const shown = useMemo(() => {
    if (!items) return [];
    const q = f.q.trim().toLowerCase();
    return items
      .filter((c) => (!q || c.title?.toLowerCase().includes(q) || String(c.id).toLowerCase().includes(q))
        && (!f.status || c.status === f.status) && (!f.category || c.category === f.category) && (!f.severity || c.severity === f.severity))
      .sort((a, b) => (new Date(b.created_at) - new Date(a.created_at)) * (f.sort === 'new' ? 1 : -1));
  }, [items, f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const select = (k, label, opts) => (
    <select aria-label={label} className="input w-auto" value={f[k]} onChange={set(k)}>
      <option value="">{label}</option>{opts.map((o) => <option key={o} value={o}>{pretty(o)}</option>)}
    </select>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{isStaffSide ? 'Complaint queue' : 'My complaints'}</h1>
        {!isStaffSide && <Link to="/complaints/new" className="btn-primary">New complaint</Link>}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input aria-label="Search by title or ID" placeholder="Search by title or ID" className="input pl-9" value={f.q} onChange={set('q')} />
        </div>
        {select('status', 'All statuses', STATUSES)}
        {select('category', 'All categories', options('category'))}
        {select('severity', 'All severities', options('severity'))}
        <select aria-label="Sort" className="input w-auto" value={f.sort} onChange={set('sort')}><option value="new">Newest first</option><option value="old">Oldest first</option></select>
        <button className="btn-ghost" onClick={() => setF(blank)}>Reset</button>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : !items ? <Skeleton rows={5} /> :
        shown.length === 0 ? (
          <EmptyState title={items.length ? 'No matches' : 'No complaints yet'} text={items.length ? 'Try changing or resetting the filters.' : 'Complaints will appear here.'}
            action={items.length ? <button className="btn-ghost" onClick={() => setF(blank)}>Reset filters</button> : !isStaffSide && <Link to="/complaints/new" className="btn-primary">Report an issue</Link>} />
        ) : (
          <div className="space-y-2">{shown.map((c) => <ComplaintRow key={c.id} c={c} showStaffFields={isStaffSide} />)}
            <p className="pt-1 text-xs text-slate-500">Showing {shown.length} of {items.length}. Filtering happens in your browser on the loaded results.</p></div>
        )}
    </div>
  );
}
