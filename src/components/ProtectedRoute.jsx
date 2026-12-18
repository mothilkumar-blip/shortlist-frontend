import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';
import EmptyState from './EmptyState';
import { ROLE_HOME, ROLE_LABELS } from '../utils/constants';

/**
 * <ProtectedRoute />                      any logged-in user
 * <ProtectedRoute roles={['RECRUITER']} /> only those roles
 *
 * This only controls what the UI shows. The backend enforces the same rules on every API call.
 */
export default function ProtectedRoute({ roles }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Spinner fullPage label="Checking your session..." />;

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState
        icon="lock"
        title="Access denied"
        message={`This page is only for ${roles.map((r) => ROLE_LABELS[r] || r).join(' / ')} accounts. You are logged in as ${ROLE_LABELS[user.role] || user.role}.`}
      >
        <Link to={ROLE_HOME[user.role]} className="btn btn-primary">
          Go to my dashboard
        </Link>
      </EmptyState>
    );
  }

  return <Outlet />;
}
