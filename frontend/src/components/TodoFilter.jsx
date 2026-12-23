const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
];

export function TodoFilter({ filter, onChange }) {
  return (
    <div className="filter-bar" role="tablist" aria-label="Filter todos">
      {FILTERS.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={filter === item.key}
          className={`filter-btn ${filter === item.key ? "active" : ""}`}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
