
import pytest
import subprocess
import json
from pathlib import Path


@pytest.fixture(scope="module")
def program(tmp_path_factory):
    folder = Path(__file__).resolve().parents[1]
    source = folder / "src" / "api_main.cpp"
    exe = tmp_path_factory.mktemp("mlfq") / "schedlab_api"

    result = subprocess.run(
        ["g++", "-std=c++17", str(source), "-o", str(exe)],
        capture_output=True,
        text=True
    )

    assert result.returncode == 0, result.stderr
    return exe


def run_mlfq(program, processes):
    data = "MLFQ\n" + str(len(processes)) + "\n"

    for pid, arrival, burst in processes:
        data += f"{pid} {arrival} {burst}\n"

    return subprocess.run(
        [str(program)],
        input=data,
        capture_output=True,
        text=True,
        timeout=5
    )


def test_single_process(program):
    result = run_mlfq(program, [(1, 0, 1)])
    output = json.loads(result.stdout)

    assert result.returncode == 0
    assert output["processes"][0]["completion_time"] == 1
    assert output["processes"][0]["waiting_time"] == 0
    assert output["processes"][0]["response_time"] == 0


def test_time_quantum(program):
    result = run_mlfq(program, [(1, 0, 9)])
    output = json.loads(result.stdout)
    chart = output["gantt_chart"]

    assert [(s["start"], s["end"]) for s in chart] == [
        (0, 2), (2, 6), (6, 9)
    ]


def test_queue_demotion(program):
    result = run_mlfq(program, [
        (1, 0, 7),
        (2, 0, 3)
    ])
    output = json.loads(result.stdout)

    chart = output["gantt_chart"]
    assert [s["pid"] for s in chart] == [1, 2, 1, 2, 1]

    p1, p2 = output["processes"]

    assert p1["completion_time"] == 10
    assert p1["turnaround_time"] == 10
    assert p1["waiting_time"] == 3
    assert p1["response_time"] == 0

    assert p2["completion_time"] == 9
    assert p2["turnaround_time"] == 9
    assert p2["waiting_time"] == 6
    assert p2["response_time"] == 2


def test_new_high_priority_arrival(program):
    result = run_mlfq(program, [
        (1, 0, 8),
        (2, 3, 1)
    ])
    output = json.loads(result.stdout)

    chart = output["gantt_chart"]

    assert [(s["pid"], s["start"], s["end"])
            for s in chart] == [
        (1, 0, 2),
        (1, 2, 3),
        (2, 3, 4),
        (1, 4, 7),
        (1, 7, 9)
    ]


def test_empty_input(program):
    result = run_mlfq(program, [])

    assert result.returncode != 0
    assert json.loads(result.stdout)["error"] == "Invalid process count"


def test_idle_cpu(program):
    result = run_mlfq(program, [(1, 4, 1)])
    output = json.loads(result.stdout)

    assert output["gantt_chart"][0] == {
        "pid": 0, "start": 0, "end": 4
    }
    assert output["processes"][0]["completion_time"] == 5
    assert output["processes"][0]["waiting_time"] == 0
