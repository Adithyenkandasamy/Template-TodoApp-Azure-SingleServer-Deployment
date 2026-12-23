import { useEffect, useState } from "react";

export function TodoForm({ onSubmit, submitting, editingTodo, onCancelEdit }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (editingTodo) {
      setTitle(editingTodo.title || "");
      setDescription(editingTodo.description || "");
    } else {
      setTitle("");
      setDescription("");
    }
  }, [editingTodo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const ok = await onSubmit({
      title: title.trim(),
      description: description.trim() || null,
    });

    if (ok && !editingTodo) {
      setTitle("");
      setDescription("");
    }
  };

  return (
    <form className="todo-form card" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>{editingTodo ? "Edit Todo" : "New Todo"}</h2>
        {editingTodo && (
          <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="todo-title">Title</label>
        <input
          id="todo-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          maxLength={255}
          required
          disabled={submitting}
        />
      </div>

      <div className="form-group">
        <label htmlFor="todo-description">Description (optional)</label>
        <textarea
          id="todo-description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add context, acceptance criteria, or notes..."
          maxLength={2000}
          disabled={submitting}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting || !title.trim()}>
          {submitting ? "Saving..." : editingTodo ? "Save Changes" : "Add Todo"}
        </button>
      </div>
    </form>
  );
}
