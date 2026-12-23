export function TodoItem({ todo, onToggle, onEdit, onDelete, onSelect, disabled }) {
  return (
    <li className={`todo-item ${todo.is_completed ? "completed" : ""}`}>
      <div className="todo-main">
        <input
          type="checkbox"
          className="todo-checkbox"
          checked={todo.is_completed}
          onChange={() => onToggle(todo)}
          disabled={disabled}
          aria-label={`Mark "${todo.title}" as ${todo.is_completed ? "pending" : "completed"}`}
        />
        <div className="todo-content">
          <button
            type="button"
            className="todo-title-btn"
            onClick={() => onSelect(todo)}
          >
            {todo.title}
          </button>
          {todo.description && (
            <p className="todo-desc-preview">{todo.description}</p>
          )}
        </div>
      </div>

      <div className="todo-actions">
        <span className={`badge ${todo.is_completed ? "badge-done" : "badge-pending"}`}>
          {todo.is_completed ? "Completed" : "Pending"}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => onSelect(todo)}
          disabled={disabled}
        >
          Details
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => onEdit(todo)}
          disabled={disabled}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(todo.id)}
          disabled={disabled}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
