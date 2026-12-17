import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CheckCheck, FilePlus2, LayoutDashboard, ListChecks, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../services/auth';

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-600 text-white"><CheckCheck className="h-5 w-5" /></span>
      <span className="leading-tight">
        <span className="block font-semibold text-slate-900">ResolveIQ</span>
        <span className="block text-xs text-slate-500">Complaint &amp; Maintenance Portal</span>
      </span>
    </div>
  );
}

export default function Layout() {
  const { profile, user, isStaffSide } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const items = isStaffSide
    ? [{ to: '/', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/complaints', label: 'Complaint Queue', icon: ListChecks }, { to: '/profile', label: 'Account', icon: UserRound }]
    : [{ to: '/', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/complaints', label: 'My Complaints', icon: ListChecks }, { to: '/complaints/new', label: 'Submit Complaint', icon: FilePlus2 }, { to: '/profile', label: 'Account', icon: UserRound }];

  const nav = (
    <nav className="mt-6 space-y-1" aria-label="Main">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
          <Icon className="h-4 w-4" />{label}
        </NavLink>
      ))}
    </nav>
  );

  const name = profile?.full_name || user?.email;
  const handleSignOut = async () => { await signOut(); navigate('/login'); };

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-5 lg:block"><Logo />{nav}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between"><Logo /><button aria-label="Close menu" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            {nav}
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
        <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
        <div className="hidden text-sm text-slate-500 lg:block">{profile?.role ? `${profile.role.charAt(0)}${profile.role.slice(1).toLowerCase()} portal` : ''}</div>
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">{(name || '?').charAt(0).toUpperCase()}</span>
          <span className="hidden max-w-[10rem] truncate text-sm sm:block">{name}</span>
          <button className="btn-ghost px-2.5 py-1.5" onClick={handleSignOut} aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6"><Outlet /></main>
    </div>
  );
}
