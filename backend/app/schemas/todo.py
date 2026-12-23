from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TodoBase(BaseModel):
    """Shared fields for Todo creation and update."""

    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=2000)

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Title must not be empty")
        return stripped


class TodoCreate(TodoBase):
    """Schema for creating a new Todo."""
    pass


class TodoUpdate(BaseModel):
    """Schema for updating an existing Todo."""

    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=2000)
    is_completed: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: Optional[str]) -> Optional[str]:
        if value is not None:
            stripped = value.strip()
            if not stripped:
                raise ValueError("Title must not be empty")
            return stripped
        return value


class TodoComplete(BaseModel):
    """Schema for marking a Todo as completed or pending."""

    is_completed: bool = True


class TodoResponse(BaseModel):
    """Schema representing a Todo returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    description: Optional[str] = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime


class TodoListResponse(BaseModel):
    """Schema representing a list of Todos with summary counts."""

    items: list[TodoResponse]
    total: int
    completed: int
    pending: int
