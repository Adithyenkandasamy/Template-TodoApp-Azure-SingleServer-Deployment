export function TodoStats({ counts }) {
  return (
    <section className="stats-grid" aria-label="Todo statistics">
      <div className="stat-card">
        <span className="stat-label">Total</span>
        <strong className="stat-value">{counts.total}</strong>
      </div>
      <div className="stat-card stat-pending">
        <span className="stat-label">Pending</span>
        <strong className="stat-value">{counts.pending}</strong>
      </div>
      <div className="stat-card stat-completed">
        <span className="stat-label">Completed</span>
        <strong className="stat-value">{counts.completed}</strong>
      </div>
    </section>
  );
}
