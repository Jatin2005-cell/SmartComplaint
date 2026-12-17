import { Link } from 'react-router-dom';
import { SeverityBadge, StatusBadge, fmtDate } from './ui';

export const dept = (c) => c.department ?? c.department_name ?? c.departments?.name ?? null;

export default function ComplaintRow({ c, showStaffFields }) {
  return (
    <Link to={`/complaints/${c.id}`} className="card block p-4 transition-colors hover:border-indigo-300">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="break-words font-medium text-slate-900 [overflow-wrap:anywhere]">{c.title}</p>
          <p className="mt-1 text-xs text-slate-500">
            #{String(c.id).slice(0, 8)} · {fmtDate(c.created_at)}
            {c.category ? ` · ${c.category}` : ''}
            {showStaffFields && dept(c) ? ` · ${dept(c)}` : ''}
            {showStaffFields && c.priority_score != null ? ` · Priority ${c.priority_score}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2"><SeverityBadge severity={c.severity} /><StatusBadge status={c.status} /></div>
      </div>
    </Link>
  );
}
