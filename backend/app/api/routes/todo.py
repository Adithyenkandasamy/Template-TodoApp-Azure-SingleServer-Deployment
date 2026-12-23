from typing import Literal, Optional
from uuid import UUID

from fastapi import APIRouter, Body, Query, Response, status

from app.schemas.todo import TodoComplete, TodoCreate, TodoListResponse, TodoResponse, TodoUpdate
from app.services.todo_service import TodoService

router = APIRouter(prefix="/todos", tags=["Todos"])


@router.post(
    "",
    response_model=TodoResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new Todo",
)
def create_todo(payload: TodoCreate) -> TodoResponse:
    return TodoService.create_todo(payload)


@router.get(
    "",
    response_model=TodoListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Todos with optional status filter and counts",
)
def list_todos(
    status_filter: Literal["all", "completed", "pending"] = Query(
        default="all",
        alias="status",
        description="Filter todos by completion status",
    ),
) -> TodoListResponse:
    return TodoService.list_todos(status_filter=status_filter)


@router.get(
    "/{todo_id}",
    response_model=TodoResponse,
    status_code=status.HTTP_200_OK,
    summary="Get a single Todo by ID",
)
def get_todo(todo_id: UUID) -> TodoResponse:
    return TodoService.get_todo(todo_id)


@router.put(
    "/{todo_id}",
    response_model=TodoResponse,
    status_code=status.HTTP_200_OK,
    summary="Update an existing Todo",
)
def update_todo(todo_id: UUID, payload: TodoUpdate) -> TodoResponse:
    return TodoService.update_todo(todo_id, payload)


@router.patch(
    "/{todo_id}/complete",
    response_model=TodoResponse,
    status_code=status.HTTP_200_OK,
    summary="Mark a Todo as completed or pending",
)
def complete_todo(
    todo_id: UUID,
    payload: Optional[TodoComplete] = Body(default=None),
) -> TodoResponse:
    is_completed = payload.is_completed if payload is not None else True
    return TodoService.set_todo_completion(todo_id, is_completed=is_completed)


@router.delete(
    "/{todo_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a Todo",
)
def delete_todo(todo_id: UUID) -> Response:
    TodoService.delete_todo(todo_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
