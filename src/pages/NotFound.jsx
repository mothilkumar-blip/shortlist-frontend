import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME } from '../utils/constants';

export default function NotFound() {
  const { user } = useAuth();
  return (
    <EmptyState icon="search" title="Page not found" message="The page you are looking for does not exist.">
      <Link to={ROLE_HOME[user?.role] || '/login'} className="btn btn-primary">
        Go to dashboard
      </Link>
    </EmptyState>
  );
}
