
import pytest
from fastapi import HTTPException
from backend.validation import validate_processes, validate_algorithm


def test_valid_process():
    validate_processes([
        {"arrival_time": 0, "burst_time": 5}
    ])


@pytest.mark.parametrize("processes", [
    [],
    [{"arrival_time": -1, "burst_time": 5}],
    [{"arrival_time": 0, "burst_time": 0}],
    [{"arrival_time": 0, "burst_time": -5}],
    [{"arrival_time": 0}],
    [{"burst_time": 5}],
    [{"arrival_time": "abc", "burst_time": 5}],
    [{"arrival_time": 0, "burst_time": "abc"}],
    [None],
    None
])
def test_invalid_processes(processes):
    with pytest.raises(HTTPException) as error:
        validate_processes(processes)

    assert error.value.status_code == 400


@pytest.mark.parametrize("algorithm", [
    "fcfs", "sjf", "rr", "priority", "mlfq"
])
def test_valid_algorithm(algorithm):
    validate_algorithm(algorithm)


@pytest.mark.parametrize("algorithm", [
    "invalid", "", None, 123
])
def test_invalid_algorithm(algorithm):
    with pytest.raises(HTTPException) as error:
        validate_algorithm(algorithm)

    assert error.value.status_code == 400
