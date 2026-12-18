import { useCallback, useEffect, useMemo, useState } from 'react';
import { candidateService } from '../services/candidateService';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import FilterBar from '../components/FilterBar';
import CandidateTable from '../components/CandidateTable';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Icon from '../components/Icons';

const EMPTY_SUMMARY = { TOTAL: 0, APPLIED: 0, SHORTLISTED: 0, REJECTED: 0 };

export default function HRDashboard() {
  const [summary, setSummary] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Statistics come from GET /api/candidates/summary, the list from GET /api/candidates[?status=].
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [stats, list] = await Promise.all([
        candidateService.summary(),
        candidateService.list(statusFilter === 'ALL' ? undefined : statusFilter),
      ]);
      setSummary(stats);
      setCandidates(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter((c) =>
      [c.name, c.email, c.position, ...(c.skills || [])].some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [candidates, search]);

  const stats = summary || EMPTY_SUMMARY;
  const pct = (n) => (stats.TOTAL ? Math.round((n / stats.TOTAL) * 100) : 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>HR Dashboard</h1>
          <p className="muted">Monitor the shortlisting process. This view is read-only.</p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={16} /> Refresh
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total candidates" value={stats.TOTAL} tone="total" icon="users" loading={loading && !summary} />
        <StatCard label="Applied" value={stats.APPLIED} tone="applied" icon="inbox" loading={loading && !summary} />
        <StatCard label="Shortlisted" value={stats.SHORTLISTED} tone="shortlisted" icon="check" loading={loading && !summary} />
        <StatCard label="Rejected" value={stats.REJECTED} tone="rejected" icon="x" loading={loading && !summary} />
      </div>

      {summary && stats.TOTAL > 0 && (
        <section className="card pipeline">
          <div className="card-head">
            <h2>Shortlisting pipeline</h2>
            <span className="muted small">Share of all candidates by status</span>
          </div>
          <div className="pipeline-bar" role="img" aria-label="Pipeline distribution">
            <span className="seg seg-applied" style={{ width: `${pct(stats.APPLIED)}%` }} />
            <span className="seg seg-shortlisted" style={{ width: `${pct(stats.SHORTLISTED)}%` }} />
            <span className="seg seg-rejected" style={{ width: `${pct(stats.REJECTED)}%` }} />
          </div>
          <div className="pipeline-legend">
            <span><i className="legend-dot seg-applied" /> Applied {pct(stats.APPLIED)}%</span>
            <span><i className="legend-dot seg-shortlisted" /> Shortlisted {pct(stats.SHORTLISTED)}%</span>
            <span><i className="legend-dot seg-rejected" /> Rejected {pct(stats.REJECTED)}%</span>
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>All candidates</h2>
          <span className="muted small">
            Showing {visible.length} {statusFilter !== 'ALL' ? statusFilter.toLowerCase() : ''} candidate
            {visible.length === 1 ? '' : 's'}
          </span>
        </div>

        <FilterBar
          search={search}
          onSearch={setSearch}
          status={statusFilter}
          onStatus={setStatusFilter}
          counts={summary || undefined}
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

        {/* No onAction passed, so the table has no status buttons: HR cannot change anything. */}
        {!loading && !error && (
          <CandidateTable
            candidates={visible}
            empty={
              <EmptyState
                icon="users"
                title={candidates.length ? 'No matching candidates' : 'No candidates found'}
                message={
                  candidates.length
                    ? 'Try a different search term.'
                    : statusFilter === 'ALL'
                      ? 'Recruiters have not added any candidates yet.'
                      : `There are no ${statusFilter.toLowerCase()} candidates right now.`
                }
              />
            }
          />
        )}
      </section>
    </>
  );
}
