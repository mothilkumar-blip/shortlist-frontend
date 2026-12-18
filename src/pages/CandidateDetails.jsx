import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { candidateService } from '../services/candidateService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import StatusChangeModal from '../components/StatusChangeModal';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Icon from '../components/Icons';
import { ACTION_LABELS, ROLE_HOME, ROLES, STATUSES, STATUS_LABELS } from '../utils/constants';
import { formatDateTime, formatExperience, initials } from '../utils/format';

export default function CandidateDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, status }
  const [pending, setPending] = useState(null);
  const [updating, setUpdating] = useState(false);

  const isRecruiter = user.role === ROLES.RECRUITER;
  const backTo = ROLE_HOME[user.role];

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCandidate(await candidateService.get(id));
    } catch (err) {
      setError({ message: getErrorMessage(err, 'Could not load this candidate.'), status: err.response?.status });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmChange = async () => {
    const { next } = pending;
    setUpdating(true);
    try {
      const updated = await candidateService.updateStatus(candidate.id, next);
      setCandidate(updated);
      toast.success(`${updated.name} is now ${updated.status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update the status.'));
      if (err.response?.status === 409) load();
    } finally {
      setUpdating(false);
      setPending(null);
    }
  };

  if (loading) return <Spinner label="Loading candidate..." />;

  if (error) {
    return (
      <EmptyState
        icon="users"
        title={error.status === 404 ? 'Candidate not found' : 'Could not load candidate'}
        message={error.message}
      >
        <Link to={backTo} className="btn btn-primary">
          Back to dashboard
        </Link>
      </EmptyState>
    );
  }

  const next = candidate.allowedNextStatuses || [];
  const history = [...(candidate.history || [])].reverse(); // newest first
  const currentIndex = STATUSES.indexOf(candidate.status);

  return (
    <>
      <div className="page-head">
        <div>
          <Link to={backTo} className="back-link">
            <Icon name="arrowLeft" size={16} /> Back to dashboard
          </Link>
          <h1>Candidate Details</h1>
        </div>
      </div>

      <div className="details-grid">
        <section className="card">
          <div className="profile-head">
            <span className="avatar avatar-xl">{initials(candidate.name)}</span>
            <div>
              <h2 className="profile-name">{candidate.name}</h2>
              <div className="muted">{candidate.position}</div>
            </div>
            <div className="profile-status">
              <StatusBadge status={candidate.status} />
            </div>
          </div>

          <dl className="info-list">
            <div>
              <dt>Email</dt>
              <dd>{candidate.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{candidate.phone}</dd>
            </div>
            <div>
              <dt>Applied position</dt>
              <dd>{candidate.position}</dd>
            </div>
            <div>
              <dt>Experience</dt>
              <dd>{formatExperience(candidate.experienceYears)}</dd>
            </div>
            <div>
              <dt>Applied on</dt>
              <dd>{formatDateTime(candidate.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(candidate.updatedAt)}</dd>
            </div>
            <div className="info-wide">
              <dt>Skills</dt>
              <dd>
                <div className="chips">
                  {(candidate.skills || []).length ? (
                    candidate.skills.map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="muted">No skills listed</span>
                  )}
                </div>
              </dd>
            </div>
          </dl>
        </section>

        <div className="details-side">
          <section className="card">
            <div className="card-head">
              <h2>Status</h2>
            </div>

            <ol className="stepper">
              {STATUSES.map((s, i) => {
                const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'todo';
                return (
                  <li key={s} className={`step step-${state} step-${s.toLowerCase()}`}>
                    <span className="step-dot">{state === 'done' ? <Icon name="check" size={12} /> : i + 1}</span>
                    <span className="step-label">{STATUS_LABELS[s]}</span>
                  </li>
                );
              })}
            </ol>

            {isRecruiter && next.length > 0 && (
              <div className="status-actions">
                {next.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`btn ${status === 'REJECTED' ? 'btn-danger-outline' : 'btn-success'}`}
                    onClick={() => setPending({ candidate, next: status })}
                  >
                    {ACTION_LABELS[status] || `Move to ${status}`}
                  </button>
                ))}
              </div>
            )}

            {isRecruiter && next.length === 0 && (
              <p className="final-note">
                <Icon name="lock" size={14} /> {STATUS_LABELS[candidate.status]} is a final status and cannot be changed.
              </p>
            )}

            {!isRecruiter && <p className="muted small">HR has read-only access. Only recruiters can change statuses.</p>}
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Status history</h2>
            </div>
            {history.length === 0 ? (
              <p className="muted">No status changes yet. This candidate is still in the initial APPLIED stage.</p>
            ) : (
              <ul className="timeline">
                {history.map((h, i) => (
                  <li key={`${h.changedAt}-${i}`}>
                    <span className={`timeline-dot dot-${String(h.to).toLowerCase()}`} />
                    <div className="timeline-body">
                      <div className="timeline-change">
                        <StatusBadge status={h.from} />
                        <span aria-hidden="true">&rarr;</span>
                        <StatusBadge status={h.to} />
                      </div>
                      <div className="muted small">
                        by {h.changedBy} &middot; {formatDateTime(h.changedAt)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <StatusChangeModal pending={pending} busy={updating} onConfirm={confirmChange} onCancel={() => setPending(null)} />
    </>
  );
}
