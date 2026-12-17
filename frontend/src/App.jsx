
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import { Signup, ForgotPassword } from './pages/AuthOther';
import Dashboard from './pages/Dashboard';
import Complaints from './pages/Complaints';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import Profile from './pages/Profile';
import { NotFound, Unauthorized } from './pages/Misc';
import { Skeleton } from './components/ui';
import { signOut } from './services/auth';

function Protected({ roles }) {
  const { session, profile, profileError, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-lg p-8">
        <Skeleton rows={3} />
      </div>
    );
  }

  if (!session) {
    const loginPath = location.pathname.startsWith('/staff')
      ? '/staff-login'
      : '/student-login';

    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-lg font-semibold">
          We couldn’t load your profile
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {profileError} Ask an administrator to check your profile record,
          then sign in again.
        </p>
        <button className="btn-ghost mt-4" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }

  if (roles && !roles.includes(profile.role)) {
    return <Unauthorized />;
  }

  return <Layout />;
}

function RoleLogin({ portal }) {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-lg p-8">
        <Skeleton rows={3} />
      </div>
    );
  }

  if (session && profile) {
    if (portal === 'STUDENT' && profile.role !== 'STUDENT') {
      return <Navigate to="/staff-login" replace />;
    }

    if (portal === 'STAFF' && profile.role === 'STUDENT') {
      return <Navigate to="/student-login" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <Login portal={portal} />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<Navigate to="/student-login" replace />}
      />

      <Route
        path="/student-login"
        element={<RoleLogin portal="STUDENT" />}
      />

      <Route
        path="/staff-login"
        element={<RoleLogin portal="STAFF" />}
      />

      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/complaints/:id" element={<ComplaintDetails />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route element={<Protected roles={['STUDENT']} />}>
        <Route path="/complaints/new" element={<CreateComplaint />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
