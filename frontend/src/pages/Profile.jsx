import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { profile, user } = useAuth();
  const rows = [['Full name', profile.full_name], ['Email', user.email], ['Role', profile.role], ['Department', profile.department ?? profile.department_id]];
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Account</h1>
      <dl className="card mt-5 divide-y divide-slate-100">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt className="text-slate-500">{k}</dt><dd className="break-all text-right font-medium">{v || '—'}</dd></div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-slate-500">Profile editing isn’t available yet. It needs an approved update route or RLS policy.</p>
    </div>
  );
}
