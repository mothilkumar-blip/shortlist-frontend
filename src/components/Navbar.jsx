import Icon from './Icons';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/constants';
import { initials } from '../utils/format';

export default function Navbar({ onMenu }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" size={22} />
      </button>
      <div className="topbar-title">Candidate Shortlisting Management System</div>
      <div className="topbar-user">
        <div className="topbar-user-text">
          <div className="topbar-name">{user.name}</div>
          <div className="topbar-email">{user.email}</div>
        </div>
        <span className={`role-pill role-${user.role.toLowerCase()}`}>{ROLE_LABELS[user.role] || user.role}</span>
        <span className="avatar avatar-lg">{initials(user.name)}</span>
      </div>
    </header>
  );
}
