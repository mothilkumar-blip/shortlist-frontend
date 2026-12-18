import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { candidateService } from '../services/candidateService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import FilterBar from '../components/FilterBar';
import CandidateTable from '../components/CandidateTable';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Icon from '../components/Icons';
import StatusChangeModal from '../components/StatusChangeModal';

export default function RecruiterDashboard() {
  const toast = useToast();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pending, setPending] = useState(null); // { candidate, next }
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCandidates(await candidateService.list());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load candidates.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // The /summary endpoint is HR-only, so recruiter counts come from the candidate list itself.
  const counts = useMemo(() => {
    const c = { TOTAL: candidates.length, APPLIED: 0, SHORTLISTED: 0, REJECTED: 0 };
    candidates.forEach((x) => {
      if (c[x.status] !== undefined) c[x.status] += 1;
    });
    return c;
  }, [candidates]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return [c.name, c.email, c.position, ...(c.skills || [])].some((v) => String(v).toLowerCase().includes(q));
    });
  }, [candidates, search, statusFilter]);

  const confirmChange = async () => {
    const { candidate, next } = pending;
    setUpdating(true);
    try {
      const updated = await candidateService.updateStatus(candidate.id, next);
      setCandidates((list) => list.map((c) => (c.id === updated.id ? updated : c)));
      toast.success(`${updated.name} is now ${updated.status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update the status.'));
      // 409 means the data changed or the move is not allowed: reload to show the real state.
      if (err.response?.status === 409 || err.response?.status === 404) load();
    } finally {
      setUpdating(false);
      setPending(null);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
  };

  const noCandidates = !loading && !error && candidates.length === 0;
  const noMatches = !loading && !error && candidates.length > 0 && visible.length === 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Recruiter Dashboard</h1>
          <p className="muted">Review applications and move candidates through the shortlisting flow.</p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={16} /> Refresh
          </button>
          <Link to="/recruiter/candidates/new" className="btn btn-primary">
            <Icon name="plus" size={16} /> Add Candidate
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total candidates" value={counts.TOTAL} tone="total" icon="users" loading={loading} />
        <StatCard label="Applied" value={counts.APPLIED} tone="applied" icon="inbox" loading={loading} />
        <StatCard label="Shortlisted" value={counts.SHORTLISTED} tone="shortlisted" icon="check" loading={loading} />
        <StatCard label="Rejected" value={counts.REJECTED} tone="rejected" icon="x" loading={loading} />
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Candidates</h2>
          <span className="muted small">
            Showing {visible.length} of {candidates.length}
          </span>
        </div>

        <FilterBar
          search={search}
          onSearch={setSearch}
          status={statusFilter}
          onStatus={setStatusFilter}
          counts={counts}
        />

        {loading && <Spinner label="Loading candidates..." />}

        {error && (
          <div className="alert alert-error">
            {error}{' '}
            <button type="button" className="link-btn" onClick={load}>
              Try again
            </button>
          </div>
        )}

        {noCandidates && (
          <EmptyState
            icon="users"
            title="No candidates yet"
            message="Add your first candidate to start the shortlisting process."
          >
            <Link to="/recruiter/candidates/new" className="btn btn-primary">
              <Icon name="plus" size={16} /> Add Candidate
            </Link>
          </EmptyState>
        )}

        {noMatches && (
          <EmptyState icon="search" title="No matching candidates" message="Try a different search or status filter.">
            <button type="button" className="btn btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          </EmptyState>
        )}

        {!loading && !error && (
          <CandidateTable
            candidates={visible}
            busyId={updating ? pending?.candidate.id : null}
            onAction={(candidate, next) => setPending({ candidate, next })}
          />
        )}
      </section>

      <StatusChangeModal
        pending={pending}
        busy={updating}
        onConfirm={confirmChange}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
