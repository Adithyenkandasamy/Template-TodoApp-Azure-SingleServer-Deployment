export function TodoDetailModal({ todo, onClose }) {
  if (!todo) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="detail-title">{todo.title}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close details">
            Close
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-row">
            <span className="detail-label">Status</span>
            <span className={`badge ${todo.is_completed ? "badge-done" : "badge-pending"}`}>
              {todo.is_completed ? "Completed" : "Pending"}
            </span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Description</span>
            <p className="detail-text">{todo.description || "No description provided."}</p>
          </div>

          <div className="detail-row">
            <span className="detail-label">ID</span>
            <code className="detail-code">{todo.id}</code>
          </div>

          <div className="detail-meta">
            <span>Created: {new Date(todo.created_at).toLocaleString()}</span>
            <span>Updated: {new Date(todo.updated_at).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
