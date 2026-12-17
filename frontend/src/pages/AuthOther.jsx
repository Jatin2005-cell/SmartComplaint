import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Field } from '../components/ui';
import { AuthShell, friendlyAuthError } from './Login';
import { sendPasswordReset, signUp } from '../services/auth';

export function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setError(''); setBusy(true);
    try { await signUp(form.email.trim(), form.password, form.name.trim()); setDone(true); }
    catch (err) { setError(friendlyAuthError(err.message)); }
    finally { setBusy(false); }
  };

  if (done) return (
    <AuthShell title="Check your email" subtitle="If email confirmation is enabled, open the link we sent, then sign in.">
      <Link to="/login" className="btn-primary w-full">Go to sign in</Link>
    </AuthShell>
  );
  return (
    <AuthShell title="Create account" subtitle="New accounts are created with the student role by default; your project must create the matching profile row.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="name" label="Full name"><input id="name" required className="input" value={form.name} onChange={set('name')} /></Field>
        <Field id="email" label="Email"><input id="email" type="email" autoComplete="email" required className="input" value={form.email} onChange={set('email')} /></Field>
        <Field id="password" label="Password" hint="At least 8 characters."><input id="password" type="password" autoComplete="new-password" required className="input" value={form.password} onChange={set('password')} /></Field>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy || !form.name || !form.email || !form.password}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Create account</button>
        <p className="text-center text-sm"><Link to="/login" className="text-indigo-600 hover:underline">Back to sign in</Link></p>
      </form>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await sendPasswordReset(email.trim()); setSent(true); }
    catch (err) { setError(friendlyAuthError(err.message)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Reset password" subtitle="We’ll email you a link to set a new password.">
      {sent ? <p className="text-sm text-slate-700">If an account exists for {email}, a reset link is on its way.</p> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field id="email" label="Email"><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
          <button className="btn-primary w-full" disabled={busy || !email}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Send reset link</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link to="/login" className="text-indigo-600 hover:underline">Back to sign in</Link></p>
    </AuthShell>
  );
}
