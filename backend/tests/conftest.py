import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

os.environ["SECRET_KEY"] = "test-secret-key-for-pytest-only"
os.environ["APP_ENV"] = "test"
os.environ["DEBUG"] = "false"

from app.core.config import get_settings  # noqa: E402

get_settings.cache_clear()

from app.main import app  # noqa: E402
from app.services.todo_service import clear_todos  # noqa: E402


@pytest.fixture(autouse=True)
def reset_in_memory_todos() -> Generator[None, None, None]:
    clear_todos()
    yield
    clear_todos()


@pytest.fixture()
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client
