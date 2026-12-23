import { useState } from "react";
import { TodoDetailModal } from "../components/TodoDetailModal";
import { TodoFilter } from "../components/TodoFilter";
import { TodoForm } from "../components/TodoForm";
import { TodoList } from "../components/TodoList";
import { TodoStats } from "../components/TodoStats";
import { useTodos } from "../hooks/useTodos";

export function TodoPage() {
  const {
    todos,
    counts,
    filter,
    setFilter,
    loading,
    mutating,
    error,
    clearError,
    createTodo,
    updateTodo,
    toggleComplete,
    deleteTodo,
  } = useTodos();

  const [editingTodo, setEditingTodo] = useState(null);
  const [selectedTodo, setSelectedTodo] = useState(null);

  const handleFormSubmit = async (payload) => {
    if (editingTodo) {
      const ok = await updateTodo(editingTodo.id, payload);
      if (ok) setEditingTodo(null);
      return ok;
    }
    return createTodo(payload);
  };

  return (
    <main className="container">
      <header className="app-header">
        <div>
          <p className="eyebrow">Azure Cloud Deployment Lab</p>
          <h1>Todo Manager</h1>
        </div>
        <a className="btn btn-ghost btn-sm" href="/docs" target="_blank" rel="noreferrer">
          API Docs
        </a>
      </header>

      <TodoStats counts={counts} />

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearError}>
            Dismiss
          </button>
        </div>
      )}

      <TodoForm
        onSubmit={handleFormSubmit}
        submitting={mutating}
        editingTodo={editingTodo}
        onCancelEdit={() => setEditingTodo(null)}
      />

      <section className="list-section">
        <div className="list-toolbar">
          <h2>Tasks</h2>
          <TodoFilter filter={filter} onChange={setFilter} />
        </div>

        <TodoList
          todos={todos}
          loading={loading}
          mutating={mutating}
          filter={filter}
          onToggle={toggleComplete}
          onEdit={(todo) => setEditingTodo(todo)}
          onDelete={deleteTodo}
          onSelect={(todo) => setSelectedTodo(todo)}
        />
      </section>

      <TodoDetailModal todo={selectedTodo} onClose={() => setSelectedTodo(null)} />
    </main>
  );
}
