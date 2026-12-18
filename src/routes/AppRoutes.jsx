import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME, ROLES } from '../utils/constants';
import ProtectedRoute from '../components/ProtectedRoute';
import DashboardLayout from '../components/DashboardLayout';
import Spinner from '../components/Spinner';
import Login from '../pages/Login';
import Register from '../pages/Register';
import RecruiterDashboard from '../pages/RecruiterDashboard';
import HRDashboard from '../pages/HRDashboard';
import AddCandidate from '../pages/AddCandidate';
import CandidateDetails from '../pages/CandidateDetails';
import NotFound from '../pages/NotFound';

function HomeRedirect() {
  const { user, checking } = useAuth();
  if (checking) return <Spinner fullPage label="Checking your session..." />;
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<HomeRedirect />} />

      {/* Any logged-in user */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Recruiter only */}
          <Route element={<ProtectedRoute roles={[ROLES.RECRUITER]} />}>
            <Route path="/recruiter" element={<RecruiterDashboard />} />
            <Route path="/recruiter/candidates/new" element={<AddCandidate />} />
          </Route>

          {/* HR only */}
          <Route element={<ProtectedRoute roles={[ROLES.HR]} />}>
            <Route path="/hr" element={<HRDashboard />} />
          </Route>

          {/* Both roles (HR sees it read-only) */}
          <Route path="/candidates/:id" element={<CandidateDetails />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
