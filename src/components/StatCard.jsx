import Icon from './Icons';

// tone: total | applied | shortlisted | rejected
export default function StatCard({ label, value, tone = 'total', icon = 'users', loading = false }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-icon">
        <Icon name={icon} size={22} />
      </div>
      <div>
        <div className="stat-value">{loading ? <span className="skeleton" /> : value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
