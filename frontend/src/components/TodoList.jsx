import { TodoItem } from "./TodoItem";

export function TodoList({
  todos,
  loading,
  mutating,
  filter,
  onToggle,
  onEdit,
  onDelete,
  onSelect,
}) {
  if (loading) {
    return (
      <div className="card state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading todos...</p>
      </div>
    );
  }

  if (todos.length === 0) {
    const emptyText =
      filter === "all"
        ? "No todos yet. Create your first task above."
        : `No ${filter} todos found.`;
    return (
      <div className="card state-box">
        <p className="empty-title">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          onSelect={onSelect}
          disabled={mutating}
        />
      ))}
    </ul>
  );
}
