
import pytest
from fastapi.testclient import TestClient
from backend import main

client = TestClient(main.app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "OK"


def test_wrong_algorithm():
    data = {
        "algorithm": "WRONG",
        "processes": [
            {"pid": 1, "arrival_time": 0, "burst_time": 5}
        ]
    }

    response = client.post("/schedule", json=data)
    assert response.status_code == 400


def test_invalid_process():
    data = {
        "algorithm": "FCFS",
        "processes": [
            {"pid": 1, "arrival_time": -1, "burst_time": 5}
        ]
    }

    response = client.post("/schedule", json=data)
    assert response.status_code == 422


def test_run_simulation(monkeypatch):
    def fake_exists(self):
        return True

    class FakeResult:
        returncode = 0
        stdout = '{"algorithm": "FCFS", "results": []}'

    def fake_run(*args, **kwargs):
        return FakeResult()

    monkeypatch.setattr(main.Path, "exists", fake_exists)
    monkeypatch.setattr(main.subprocess, "run", fake_run)

    data = {
        "algorithm": "FCFS",
        "processes": [
            {"pid": 1, "arrival_time": 0, "burst_time": 5}
        ]
    }

    response = client.post("/schedule", json=data)

    assert response.status_code == 200
    assert response.json()["algorithm"] == "FCFS"


def test_save_scenario(monkeypatch):
    def fake_save(**data):
        return {"id": 1, "name": data["name"]}

    monkeypatch.setattr(main, "save_scenario", fake_save)

    data = {
        "user_id": 1,
        "name": "My Test",
        "algorithm": "FCFS",
        "processes": [
            {"pid": 1, "arrival_time": 0, "burst_time": 5}
        ]
    }

    response = client.post("/scenarios", json=data)

    assert response.status_code == 201
    assert response.json()["name"] == "My Test"


def test_get_scenarios(monkeypatch):
    def fake_get(user_id):
        return [{"id": 1, "name": "My Test"}]

    monkeypatch.setattr(main, "get_scenarios_by_user", fake_get)

    response = client.get("/scenarios/user/1")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_one_scenario(monkeypatch):
    def fake_get(scenario_id):
        return {"id": scenario_id, "name": "My Test"}

    monkeypatch.setattr(main, "get_scenario_by_id", fake_get)

    response = client.get("/scenarios/1")

    assert response.status_code == 200
    assert response.json()["id"] == 1


def test_scenario_not_found(monkeypatch):
    def fake_get(scenario_id):
        return None

    monkeypatch.setattr(main, "get_scenario_by_id", fake_get)

    response = client.get("/scenarios/999")

    assert response.status_code == 404
