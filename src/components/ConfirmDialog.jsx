export default function ConfirmDialog({ title, message, icon, onConfirm, onCancel, loading, confirmText = 'Confirm', danger = false }) {
  return (
    <div className="confirm-dialog">
      <div className="confirm-icon">{icon}</div>
      <div className="confirm-title">{title}</div>
      <div className="confirm-text">{message}</div>
      <div className="confirm-actions">
        <button className="btn btn-ghost" onClick={onCancel} id="btn-confirm-cancel" disabled={loading}>Cancel</button>
        <button
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={onConfirm}
          id="btn-confirm-ok"
          disabled={loading}
        >
          {loading ? 'Processing...' : confirmText}
        </button>
      </div>
    </div>
  )
}
