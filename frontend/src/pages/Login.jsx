
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Logo } from '../components/Layout';
import { Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { supabaseConfigured } from '../lib/supabase';
import { signIn } from '../services/auth';

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Logo />
        <div className="card mt-6 p-6">
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-5">{children}</div>
        </div>
        {!supabaseConfigured && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Supabase is not configured. Check your frontend environment variables.
          </p>
        )}
      </div>
    </div>
  );
}

export function friendlyAuthError(msg) {
  if (/invalid login/i.test(msg)) return 'Incorrect email or password.';
  if (/fetch|network/i.test(msg)) return 'Network error. Check your connection and Supabase URL.';
  return msg;
}

export default function Login({ portal = 'STUDENT' }) {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isStaffPortal = portal === 'STAFF';
  const dashboard = profile?.role === 'STUDENT'
    ? '/'
    : '/';

  if (loading) {
    return <div className="p-8 text-center">Checking session...</div>;
  }

  if (session && profile) {
    if (isStaffPortal && profile.role === 'STUDENT') {
      return <Navigate to="/student-login" replace />;
    }

    if (!isStaffPortal && profile.role !== 'STUDENT') {
      return <Navigate to="/staff-login" replace />;
    }

    return <Navigate to={dashboard} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await signIn(email.trim(), password);

      // AuthContext loads the authoritative role from profiles.
      // Wait for that profile to become available before deciding access.
      const { data: { user } } = await (await import('../lib/supabase')).supabase.auth.getUser();

      if (!user) {
        setError('Unable to verify your account. Please sign in again.');
        return;
      }

      const { data: profileData, error: profileError } = await (await import('../lib/supabase')).supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError || !profileData) {
        setError('Your account profile could not be verified. Contact an administrator.');
        return;
      }

      if (profileData.role !== portal) {
        await (await import('../lib/supabase')).supabase.auth.signOut();
        setError(
          isStaffPortal
            ? 'This account is not registered as Staff. Please use Student Login.'
            : 'This account is not registered as a Student. Please use Staff Login.'
        );
        return;
      }

      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={isStaffPortal ? 'Staff Login' : 'Student Login'}
      subtitle={
        isStaffPortal
          ? 'Sign in to manage complaints assigned to your department.'
          : 'Sign in to submit complaints and track their progress.'
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="email" label="Institutional email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field id="password" label="Password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}

        <button
          className="btn-primary flex w-full items-center justify-center gap-2"
          disabled={busy || !email || !password}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </button>

        <div className="flex justify-between text-sm">
          <Link to="/forgot-password" className="text-indigo-600 hover:underline">
            Forgot password?
          </Link>
          {!isStaffPortal && (
            <Link to="/signup" className="text-indigo-600 hover:underline">
              Create account
            </Link>
          )}
        </div>

        <p className="border-t pt-4 text-center text-sm text-slate-600">
          {isStaffPortal ? 'Are you a student?' : 'Are you a staff member?'}{' '}
          <Link
            to={isStaffPortal ? '/student-login' : '/staff-login'}
            className="font-medium text-indigo-600 hover:underline"
          >
            {isStaffPortal ? 'Student Login' : 'Staff Login'}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
