import { useCallback, useEffect, useState } from "react";
import { todoApi } from "../services/todoApi";

function extractErrorMessage(err) {
  if (err?.response?.data?.detail) {
    return typeof err.response.data.detail === "string"
      ? err.response.data.detail
      : "Request validation failed";
  }
  return err?.message || "An unexpected error occurred";
}

export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [counts, setCounts] = useState({ total: 0, completed: 0, pending: 0 });
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);

  const fetchTodos = useCallback(async (activeFilter = filter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await todoApi.listTodos(activeFilter);
      setTodos(data.items);
      setCounts({
        total: data.total,
        completed: data.completed,
        pending: data.pending,
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchTodos(filter);
  }, [filter, fetchTodos]);

  const createTodo = async (payload) => {
    setMutating(true);
    setError(null);
    try {
      await todoApi.createTodo(payload);
      await fetchTodos(filter);
      return true;
    } catch (err) {
      setError(extractErrorMessage(err));
      return false;
    } finally {
      setMutating(false);
    }
  };

  const updateTodo = async (todoId, payload) => {
    setMutating(true);
    setError(null);
    try {
      await todoApi.updateTodo(todoId, payload);
      await fetchTodos(filter);
      return true;
    } catch (err) {
      setError(extractErrorMessage(err));
      return false;
    } finally {
      setMutating(false);
    }
  };

  const toggleComplete = async (todo) => {
    setMutating(true);
    setError(null);
    try {
      await todoApi.toggleComplete(todo.id, !todo.is_completed);
      await fetchTodos(filter);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setMutating(false);
    }
  };

  const deleteTodo = async (todoId) => {
    setMutating(true);
    setError(null);
    try {
      await todoApi.deleteTodo(todoId);
      await fetchTodos(filter);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setMutating(false);
    }
  };

  return {
    todos,
    counts,
    filter,
    setFilter,
    loading,
    mutating,
    error,
    clearError: () => setError(null),
    refresh: () => fetchTodos(filter),
    createTodo,
    updateTodo,
    toggleComplete,
    deleteTodo,
  };
}
