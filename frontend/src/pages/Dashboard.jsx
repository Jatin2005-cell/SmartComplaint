import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyComplaints } from '../services/complaints';
import { getStaffComplaints } from '../services/staff';
import ComplaintRow from '../components/ComplaintRow';
import { EmptyState, ErrorState, Skeleton } from '../components/ui';

const Stat = ({ label, value, tone }) => (
  <div className="card p-4"><p className="text-sm text-slate-500">{label}</p><p className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</p></div>
);

export default function Dashboard() {
  const { profile, isStaffSide } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError(''); setItems(null);
    return (isStaffSide ? getStaffComplaints() : getMyComplaints()).then(setItems).catch((e) => setError(e.userMessage || e.message));
  }, [isStaffSide]);
  useEffect(() => { load(); }, [load]);

  const count = (...s) => items.filter((c) => s.includes(c.status)).length;
  const first = (profile.full_name || '').split(' ')[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Hello{first ? `, ${first}` : ''}</h1>
          <p className="text-sm text-slate-500">{isStaffSide ? 'Complaints visible to you.' : 'Here’s where your complaints stand.'}</p>
        </div>
        {!isStaffSide && <Link to="/complaints/new" className="btn-primary"><FilePlus2 className="h-4 w-4" />Report an issue</Link>}
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : !items ? <Skeleton /> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total" value={items.length} tone="text-slate-900" />
            {isStaffSide
              ? <Stat label="New / unassigned" value={count('OPEN', 'AI_CLASSIFIED', 'QUEUED')} tone="text-amber-600" />
              : <Stat label="Open" value={count('OPEN', 'AI_CLASSIFIED', 'QUEUED', 'ASSIGNED', 'ESCALATED')} tone="text-amber-600" />}
            <Stat label="In progress" value={count('IN_PROGRESS')} tone="text-indigo-600" />
            <Stat label="Resolved" value={count('RESOLVED')} tone="text-emerald-600" />
          </div>
          {isStaffSide && (
            <Stat label="High or critical severity" value={items.filter((c) => ['high', 'critical'].includes(String(c.severity).toLowerCase())).length} tone="text-rose-600" />
          )}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Recent complaints</h2>
              {items.length > 0 && <Link to="/complaints" className="text-sm text-indigo-600 hover:underline">View all</Link>}
            </div>
            {items.length === 0 ? (
              <EmptyState title="No complaints yet" text={isStaffSide ? 'Nothing has been routed to you.' : 'Report a maintenance issue and track it here until it’s resolved.'}
                action={!isStaffSide && <Link to="/complaints/new" className="btn-primary">Report an issue</Link>} />
            ) : (
              <div className="space-y-2">{[...items].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5).map((c) => <ComplaintRow key={c.id} c={c} showStaffFields={isStaffSide} />)}</div>
            )}
          </section>
          {!isStaffSide && (
            <aside className="card bg-indigo-50/50 p-4 text-sm text-slate-600">
              <p className="font-medium text-slate-800">How it works</p>
              <p className="mt-1">Describe the problem and submit it. The system sorts it by category and severity, the right team picks it up, and every status change appears on the complaint’s timeline.</p>
            </aside>
          )}
        </>
      )}
    </div>
  );
}
