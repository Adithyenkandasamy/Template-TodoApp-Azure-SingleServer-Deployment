from datetime import datetime, timezone
from threading import Lock
from typing import Literal
from uuid import UUID, uuid4

from app.core.exceptions import NotFoundException
from app.schemas.todo import TodoCreate, TodoListResponse, TodoResponse, TodoUpdate

_todos: list[TodoResponse] = []
_lock = Lock()


def clear_todos() -> None:
    """Clear all in-memory todos (used by tests)."""
    with _lock:
        _todos.clear()


class TodoService:
    """Business logic layer using an in-memory Python list as storage."""

    @staticmethod
    def create_todo(payload: TodoCreate) -> TodoResponse:
        now = datetime.now(timezone.utc)
        todo = TodoResponse(
            id=uuid4(),
            title=payload.title,
            description=payload.description,
            is_completed=False,
            created_at=now,
            updated_at=now,
        )
        with _lock:
            _todos.insert(0, todo)
        return todo

    @staticmethod
    def list_todos(
        status_filter: Literal["all", "completed", "pending"] = "all",
    ) -> TodoListResponse:
        with _lock:
            snapshot = list(_todos)

        total = len(snapshot)
        completed = sum(1 for item in snapshot if item.is_completed)
        pending = total - completed

        if status_filter == "completed":
            items = [item for item in snapshot if item.is_completed]
        elif status_filter == "pending":
            items = [item for item in snapshot if not item.is_completed]
        else:
            items = snapshot

        return TodoListResponse(
            items=items,
            total=total,
            completed=completed,
            pending=pending,
        )

    @staticmethod
    def get_todo(todo_id: UUID) -> TodoResponse:
        with _lock:
            for item in _todos:
                if item.id == todo_id:
                    return item
        raise NotFoundException(f"Todo with id '{todo_id}' not found")

    @staticmethod
    def update_todo(todo_id: UUID, payload: TodoUpdate) -> TodoResponse:
        update_data = payload.model_dump(exclude_unset=True)
        with _lock:
            for idx, item in enumerate(_todos):
                if item.id == todo_id:
                    updated = item.model_copy(
                        update={
                            **update_data,
                            "updated_at": datetime.now(timezone.utc),
                        }
                    )
                    _todos[idx] = updated
                    return updated
        raise NotFoundException(f"Todo with id '{todo_id}' not found")

    @staticmethod
    def set_todo_completion(todo_id: UUID, is_completed: bool = True) -> TodoResponse:
        with _lock:
            for idx, item in enumerate(_todos):
                if item.id == todo_id:
                    updated = item.model_copy(
                        update={
                            "is_completed": is_completed,
                            "updated_at": datetime.now(timezone.utc),
                        }
                    )
                    _todos[idx] = updated
                    return updated
        raise NotFoundException(f"Todo with id '{todo_id}' not found")

    @staticmethod
    def delete_todo(todo_id: UUID) -> None:
        with _lock:
            for idx, item in enumerate(_todos):
                if item.id == todo_id:
                    _todos.pop(idx)
                    return
        raise NotFoundException(f"Todo with id '{todo_id}' not found")
