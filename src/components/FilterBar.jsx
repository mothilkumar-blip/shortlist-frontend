import Icon from './Icons';
import { STATUSES, STATUS_LABELS } from '../utils/constants';

// counts is optional: { APPLIED, SHORTLISTED, REJECTED, TOTAL }
export default function FilterBar({ search, onSearch, status, onStatus, counts, showSearch = true }) {
  return (
    <div className="filter-bar">
      {showSearch && (
        <div className="search-box">
          <Icon name="search" size={16} />
          <input
            type="search"
            placeholder="Search by name, email, position or skill"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            aria-label="Search candidates"
          />
        </div>
      )}
      <div className="tabs" role="tablist" aria-label="Filter by status">
        {['ALL', ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={status === s}
            className={`tab ${status === s ? 'tab-active' : ''}`}
            onClick={() => onStatus(s)}
          >
            {s === 'ALL' ? 'All' : STATUS_LABELS[s]}
            {counts && <span className="tab-count">{s === 'ALL' ? counts.TOTAL : counts[s]}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
