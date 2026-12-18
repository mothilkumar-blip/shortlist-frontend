import ConfirmModal from './ConfirmModal';
import StatusBadge from './StatusBadge';
import { ACTION_LABELS } from '../utils/constants';

// pending: { candidate, next } or null
export default function StatusChangeModal({ pending, busy, onConfirm, onCancel }) {
  const candidate = pending?.candidate;
  const next = pending?.next;

  return (
    <ConfirmModal
      open={Boolean(pending)}
      title="Confirm status change"
      confirmLabel={ACTION_LABELS[next] || 'Confirm'}
      tone={next === 'REJECTED' ? 'danger' : 'success'}
      busy={busy}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {pending && (
        <>
          <p>
            Change the status of <strong>{candidate.name}</strong>?
          </p>
          <div className="modal-change">
            <StatusBadge status={candidate.status} />
            <span aria-hidden="true">&rarr;</span>
            <StatusBadge status={next} />
          </div>
          {next === 'REJECTED' && (
            <p className="modal-warning">REJECTED is a final status. It cannot be changed afterwards.</p>
          )}
        </>
      )}
    </ConfirmModal>
  );
}
