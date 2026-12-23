import uuid
from fastapi.testclient import TestClient


def test_health_check(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["storage"] == "in-memory-list"


def test_create_todo(client: TestClient) -> None:
    payload = {"title": "Deploy to Azure VM", "description": "Configure Docker and Nginx"}
    response = client.post("/api/todos", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Deploy to Azure VM"
    assert data["description"] == "Configure Docker and Nginx"
    assert data["is_completed"] is False
    assert uuid.UUID(data["id"])
    assert "created_at" in data
    assert "updated_at" in data


def test_create_todo_blank_title_fails(client: TestClient) -> None:
    response = client.post("/api/todos", json={"title": "   "})
    assert response.status_code == 422


def test_list_todos_and_filtering(client: TestClient) -> None:
    t1 = client.post("/api/todos", json={"title": "First task"}).json()
    t2 = client.post("/api/todos", json={"title": "Second task"}).json()
    client.patch(f"/api/todos/{t1['id']}/complete")

    all_resp = client.get("/api/todos")
    assert all_resp.status_code == 200
    all_data = all_resp.json()
    assert all_data["total"] == 2
    assert all_data["completed"] == 1
    assert all_data["pending"] == 1
    assert len(all_data["items"]) == 2

    completed_resp = client.get("/api/todos?status=completed")
    assert completed_resp.status_code == 200
    completed_data = completed_resp.json()
    assert len(completed_data["items"]) == 1
    assert completed_data["items"][0]["id"] == t1["id"]

    pending_resp = client.get("/api/todos?status=pending")
    assert pending_resp.status_code == 200
    pending_data = pending_resp.json()
    assert len(pending_data["items"]) == 1
    assert pending_data["items"][0]["id"] == t2["id"]


def test_get_todo_by_id_and_not_found(client: TestClient) -> None:
    created = client.post("/api/todos", json={"title": "Inspect logs"}).json()
    resp = client.get(f"/api/todos/{created['id']}")
    assert resp.status_code == 200
    assert resp.json()["title"] == "Inspect logs"

    missing_id = str(uuid.uuid4())
    not_found = client.get(f"/api/todos/{missing_id}")
    assert not_found.status_code == 404


def test_update_todo(client: TestClient) -> None:
    created = client.post("/api/todos", json={"title": "Old title", "description": "Old desc"}).json()
    resp = client.put(
        f"/api/todos/{created['id']}",
        json={"title": "Updated title", "description": "Updated desc", "is_completed": True},
    )
    assert resp.status_code == 200
    updated = resp.json()
    assert updated["title"] == "Updated title"
    assert updated["description"] == "Updated desc"
    assert updated["is_completed"] is True


def test_complete_and_uncomplete_todo(client: TestClient) -> None:
    created = client.post("/api/todos", json={"title": "Complete me"}).json()

    resp = client.patch(f"/api/todos/{created['id']}/complete")
    assert resp.status_code == 200
    assert resp.json()["is_completed"] is True

    resp_uncomplete = client.patch(
        f"/api/todos/{created['id']}/complete",
        json={"is_completed": False},
    )
    assert resp_uncomplete.status_code == 200
    assert resp_uncomplete.json()["is_completed"] is False


def test_delete_todo(client: TestClient) -> None:
    created = client.post("/api/todos", json={"title": "Delete me"}).json()
    del_resp = client.delete(f"/api/todos/{created['id']}")
    assert del_resp.status_code == 204

    get_resp = client.get(f"/api/todos/{created['id']}")
    assert get_resp.status_code == 404


def test_update_complete_delete_not_found_and_blank_update(client: TestClient) -> None:
    missing_id = str(uuid.uuid4())

    assert client.put(f"/api/todos/{missing_id}", json={"title": "Nope"}).status_code == 404
    assert client.patch(f"/api/todos/{missing_id}/complete").status_code == 404
    assert client.delete(f"/api/todos/{missing_id}").status_code == 404

    created = client.post("/api/todos", json={"title": "Valid"}).json()
    assert client.put(f"/api/todos/{created['id']}", json={"title": "   "}).status_code == 422

