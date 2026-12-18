import { NavLink } from 'react-router-dom';
import Icon from './Icons';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

const LINKS = {
  [ROLES.RECRUITER]: [
    { to: '/recruiter', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/recruiter/candidates/new', label: 'Add Candidate', icon: 'plus' },
  ],
  [ROLES.HR]: [{ to: '/hr', label: 'HR Dashboard', icon: 'dashboard', end: true }],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const links = LINKS[user.role] || [];

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <Icon name="check" size={18} />
          </span>
          <div>
            <div className="brand-name">ShortlistPro</div>
            <div className="brand-sub">Candidate Management</div>
          </div>
        </div>

        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              <Icon name={l.icon} />
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-link nav-logout" onClick={logout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
