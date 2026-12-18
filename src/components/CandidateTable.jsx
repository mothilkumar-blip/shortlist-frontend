import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import Icon from './Icons';
import { ACTION_LABELS } from '../utils/constants';
import { formatDate, formatExperience, initials } from '../utils/format';

/**
 * candidates: array from the backend.
 * onAction(candidate, nextStatus): pass it ONLY for recruiters. Without it the table is read-only (HR).
 * Which action buttons show is decided purely by candidate.allowedNextStatuses from the backend.
 */
export default function CandidateTable({ candidates, onAction, busyId, empty }) {
  if (!candidates.length) return empty || null;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Candidate</th>
            <th>Position</th>
            <th>Experience</th>
            <th>Skills</th>
            <th>Status</th>
            <th>Applied on</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => {
            const next = c.allowedNextStatuses || [];
            const skills = c.skills || [];
            return (
              <tr key={c.id}>
                <td>
                  <div className="person">
                    <span className="avatar">{initials(c.name)}</span>
                    <div>
                      <Link to={`/candidates/${c.id}`} className="person-name">
                        {c.name}
                      </Link>
                      <div className="muted small">{c.email}</div>
                    </div>
                  </div>
                </td>
                <td>{c.position}</td>
                <td>{formatExperience(c.experienceYears)}</td>
                <td>
                  <div className="chips">
                    {skills.slice(0, 2).map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))}
                    {skills.length > 2 && <span className="chip chip-more">+{skills.length - 2}</span>}
                    {skills.length === 0 && <span className="muted">-</span>}
                  </div>
                </td>
                <td>
                  <StatusBadge status={c.status} />
                </td>
                <td>{formatDate(c.createdAt)}</td>
                <td className="col-actions">
                  <div className="row-actions">
                    <Link to={`/candidates/${c.id}`} className="btn btn-ghost btn-sm">
                      <Icon name="eye" size={15} /> View
                    </Link>
                    {onAction &&
                      next.map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={`btn btn-sm ${status === 'REJECTED' ? 'btn-danger-outline' : 'btn-success'}`}
                          disabled={busyId === c.id}
                          onClick={() => onAction(c, status)}
                        >
                          {ACTION_LABELS[status] || `Move to ${status}`}
                        </button>
                      ))}
                    {onAction && next.length === 0 && (
                      <span className="final-tag" title="Final status, cannot be changed">
                        <Icon name="lock" size={13} /> Final
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
