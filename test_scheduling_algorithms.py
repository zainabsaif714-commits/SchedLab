"""Unit tests for the C++ scheduling engine (api_main.cpp).

The engine reads text on stdin:   ALGORITHM, n, then "pid arrival burst" x n
and prints JSON. Every expected value below was calculated by hand:

    Turnaround = completion - arrival
    Waiting    = turnaround - burst
    Response   = first start - arrival
    Gantt pid 0 means the CPU was idle.

Algorithms in the engine: FCFS, SJF (non-preemptive) and MLFQ
(3 levels: quantum 2, quantum 4, then FCFS).
"""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session")
def engine(tmp_path_factory):
    """Path of the compiled engine. Builds it from api_main.cpp if needed."""
    prebuilt = ROOT / "schedlab_api"
    if prebuilt.exists():
        return prebuilt
    source = next(ROOT.rglob("api_main.cpp"), None)
    if source is None:
        pytest.fail("api_main.cpp was not found in the repository")
    compiler = shutil.which("g++")
    if compiler is None:
        pytest.skip("g++ is not installed")
    out = tmp_path_factory.mktemp("build") / "schedlab_api"
    subprocess.run(
        [compiler, "-std=c++17", "-O2", "-o", str(out), str(source)],
        check=True,
    )
    return out


def make_input(algorithm, processes):
    lines = [algorithm, str(len(processes))]
    lines += [f"{pid} {arrival} {burst}" for pid, arrival, burst in processes]
    return "\n".join(lines) + "\n"


def run(engine, text):
    result = subprocess.run(
        [str(engine)], input=text, capture_output=True, text=True, timeout=10
    )
    return result.returncode, json.loads(result.stdout)


def gantt_of(data):
    return [(s["pid"], s["start"], s["end"]) for s in data["gantt_chart"]]


def metrics_of(data):
    """{pid: (completion, turnaround, waiting, response)}"""
    return {
        p["pid"]: (
            p["completion_time"],
            p["turnaround_time"],
            p["waiting_time"],
            p["response_time"],
        )
        for p in data["processes"]
    }


def averages_of(data):
    a = data["averages"]
    return (a["waiting_time"], a["turnaround_time"], a["response_time"])


def context_switches(gantt):
    """Times the CPU moves from one real process to a different one (idle ignored).
    The engine does not print this number, so it is counted from the Gantt chart."""
    real = [pid for pid, _, _ in gantt if pid != 0]
    return sum(1 for a, b in zip(real, real[1:]) if a != b)


# ---------------------------------------------------------------------------
# Main workload: P1(0,8) P2(1,4) P3(2,9) P4(3,5)   (pid, arrival, burst)
# ---------------------------------------------------------------------------
WORKLOAD = [(1, 0, 8), (2, 1, 4), (3, 2, 9), (4, 3, 5)]

# algorithm: (gantt, {pid: (completion, turnaround, waiting, response)},
#             (avg waiting, avg turnaround, avg response), context switches)
EXPECTED = {
    "FCFS": (
        [(1, 0, 8), (2, 8, 12), (3, 12, 21), (4, 21, 26)],
        {1: (8, 8, 0, 0), 2: (12, 11, 7, 7), 3: (21, 19, 10, 10), 4: (26, 23, 18, 18)},
        (8.75, 15.25, 8.75),
        3,
    ),
    "SJF": (
        [(1, 0, 8), (2, 8, 12), (4, 12, 17), (3, 17, 26)],
        {1: (8, 8, 0, 0), 2: (12, 11, 7, 7), 3: (26, 24, 15, 15), 4: (17, 14, 9, 9)},
        (7.75, 14.25, 7.75),
        3,
    ),
    "MLFQ": (
        [(1, 0, 2), (2, 2, 4), (3, 4, 6), (4, 6, 8), (1, 8, 12),
         (2, 12, 14), (3, 14, 18), (4, 18, 21), (1, 21, 23), (3, 23, 26)],
        {1: (23, 23, 15, 0), 2: (14, 13, 9, 1), 3: (26, 24, 15, 2), 4: (21, 18, 13, 3)},
        (13.0, 19.5, 1.5),
        9,
    ),
}


@pytest.mark.parametrize("algorithm", EXPECTED)
def test_gantt_chart(engine, algorithm):
    _, data = run(engine, make_input(algorithm, WORKLOAD))
    assert gantt_of(data) == EXPECTED[algorithm][0]


@pytest.mark.parametrize("algorithm", EXPECTED)
def test_completion_turnaround_waiting_response(engine, algorithm):
    _, data = run(engine, make_input(algorithm, WORKLOAD))
    assert metrics_of(data) == EXPECTED[algorithm][1]


@pytest.mark.parametrize("algorithm", EXPECTED)
def test_average_times(engine, algorithm):
    _, data = run(engine, make_input(algorithm, WORKLOAD))
    assert averages_of(data) == pytest.approx(EXPECTED[algorithm][2], abs=0.01)


@pytest.mark.parametrize("algorithm", EXPECTED)
def test_context_switches(engine, algorithm):
    _, data = run(engine, make_input(algorithm, WORKLOAD))
    assert context_switches(gantt_of(data)) == EXPECTED[algorithm][3]


def test_algorithm_name_is_case_insensitive(engine):
    code, data = run(engine, make_input("fcfs", WORKLOAD))
    assert code == 0
    assert data["algorithm"] == "FCFS"


# ---------------------------------------------------------------------------
# Edge case 1: a single process
# ---------------------------------------------------------------------------
SINGLE = [(1, 0, 5)]
SINGLE_GANTT = {
    "FCFS": [(1, 0, 5)],
    "SJF": [(1, 0, 5)],
    "MLFQ": [(1, 0, 2), (1, 2, 5)],  # MLFQ runs 2 units, then moves to level 2
}


@pytest.mark.parametrize("algorithm", SINGLE_GANTT)
def test_single_process(engine, algorithm):
    code, data = run(engine, make_input(algorithm, SINGLE))
    assert code == 0
    assert gantt_of(data) == SINGLE_GANTT[algorithm]
    assert metrics_of(data) == {1: (5, 5, 0, 0)}
    assert averages_of(data) == pytest.approx((0.0, 5.0, 0.0), abs=0.01)
    assert context_switches(gantt_of(data)) == 0


# ---------------------------------------------------------------------------
# Edge case 2: identical arrival times: P1(0,3) P2(0,2) P3(0,1)
# ---------------------------------------------------------------------------
SAME_ARRIVAL = [(1, 0, 3), (2, 0, 2), (3, 0, 1)]
SAME_ARRIVAL_EXPECTED = {
    # FCFS keeps the input order when arrival times are equal
    "FCFS": (
        [(1, 0, 3), (2, 3, 5), (3, 5, 6)],
        {1: (3, 3, 0, 0), 2: (5, 5, 3, 3), 3: (6, 6, 5, 5)},
        (2.67, 4.67, 2.67),
    ),
    # SJF picks the shortest burst first
    "SJF": (
        [(3, 0, 1), (2, 1, 3), (1, 3, 6)],
        {1: (6, 6, 3, 3), 2: (3, 3, 1, 1), 3: (1, 1, 0, 0)},
        (1.33, 3.33, 1.33),
    ),
    "MLFQ": (
        [(1, 0, 2), (2, 2, 4), (3, 4, 5), (1, 5, 6)],
        {1: (6, 6, 3, 0), 2: (4, 4, 2, 2), 3: (5, 5, 4, 4)},
        (3.0, 5.0, 2.0),
    ),
}


@pytest.mark.parametrize("algorithm", SAME_ARRIVAL_EXPECTED)
def test_identical_arrival_times(engine, algorithm):
    gantt, metrics, averages = SAME_ARRIVAL_EXPECTED[algorithm]
    code, data = run(engine, make_input(algorithm, SAME_ARRIVAL))
    assert code == 0
    assert gantt_of(data) == gantt
    assert metrics_of(data) == metrics
    assert averages_of(data) == pytest.approx(averages, abs=0.01)


# ---------------------------------------------------------------------------
# Edge case 3: CPU idle gap: P1(0,2) then P2 arrives at 5
# ---------------------------------------------------------------------------
IDLE_GAP = [(1, 0, 2), (2, 5, 3)]


@pytest.mark.parametrize("algorithm", ["FCFS", "SJF"])
def test_idle_gap_is_shown_as_pid_zero(engine, algorithm):
    _, data = run(engine, make_input(algorithm, IDLE_GAP))
    assert gantt_of(data) == [(1, 0, 2), (0, 2, 5), (2, 5, 8)]
    assert metrics_of(data) == {1: (2, 2, 0, 0), 2: (8, 3, 0, 0)}


# ---------------------------------------------------------------------------
# Bad input must give an error and exit code 1, never a crash
# ---------------------------------------------------------------------------
INVALID_INPUTS = {
    "empty input": "",
    "zero processes": "FCFS\n0\n",
    "more than 100 processes": "FCFS\n101\n",
    "negative arrival": make_input("FCFS", [(1, -1, 5)]),
    "zero burst": make_input("FCFS", [(1, 0, 0)]),
    "pid zero": make_input("FCFS", [(0, 0, 5)]),
    "duplicate pid": make_input("FCFS", [(1, 0, 5), (1, 1, 3)]),
    "unknown algorithm": make_input("XYZ", [(1, 0, 5)]),
}


@pytest.mark.parametrize(
    "text", INVALID_INPUTS.values(), ids=INVALID_INPUTS.keys()
)
def test_invalid_input_returns_error(engine, text):
    code, data = run(engine, text)
    assert code == 1
    assert "error" in data


