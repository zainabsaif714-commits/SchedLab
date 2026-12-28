from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pathlib import Path
import subprocess
import json
from typing import Optional
import psycopg2
from psycopg2 import errors as pg_errors

try:
    from backend.db.scenario_repository import (
        save_scenario,
        get_scenarios_by_user,
        get_scenario_by_id,
        create_share_id,
        get_scenario_by_share_id,
    )
except ImportError:
    from db.scenario_repository import (
        save_scenario,
        get_scenarios_by_user,
        get_scenario_by_id,
        create_share_id,
        get_scenario_by_share_id,
    )


app = FastAPI(
    title="SchedLab API",
    description="CPU Scheduling Simulator Backend",
    version="0.2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://schedlab-frontend.onrender.com",
        "http://127.0.0.1:8080",
        "http://localhost:8080"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProcessInput(BaseModel):
    pid: int = Field(gt=0)
    arrival_time: int = Field(ge=0)
    burst_time: int = Field(gt=0)
    priority: int = Field(default=0, ge=0)


class ScheduleRequest(BaseModel):
    algorithm: str
    time_quantum: int | None = Field(default=None, gt=0)
    processes: list[ProcessInput] = Field(min_length=1, max_length=100)


class ScenarioCreate(BaseModel):
    user_id: int = Field(gt=0)
    name: str = Field(min_length=1, max_length=100)
    algorithm: str
    time_quantum: Optional[int] = Field(default=None, gt=0)
    processes: list[ProcessInput] = Field(min_length=1, max_length=100)


@app.get("/")
def home():
    return {
        "message": "Welcome to SchedLab API",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {"status": "OK"}


@app.post("/schedule")
def schedule(request: ScheduleRequest):
    if request.algorithm.upper() not in ["FCFS", "SJF", "PRIORITY", "RR", "MLFQ"]:
        raise HTTPException(
            status_code=400,
            detail="Supported algorithms are FCFS, SJF, Priority, RR and MLFQ."
        )

    project_dir = Path(__file__).resolve().parent.parent
    executable = project_dir / "schedlab_api"

    if not executable.exists():
        raise HTTPException(
            status_code=500,
            detail="C++ executable not found. Compile api_main.cpp first."
        )

    input_data = request.algorithm.upper() + "\n"
    input_data += str(len(request.processes)) + "\n"

    for process in request.processes:
        input_data += (
            f"{process.pid} "
            f"{process.arrival_time} "
            f"{process.burst_time}\n"
        )

    if request.algorithm.upper() == "RR":
        input_data += f"{request.time_quantum or 2}\n"
    if request.algorithm.upper() == "PRIORITY":
        input_data += " ".join(str(x.priority) for x in request.processes) + "\n"

    try:
        result = subprocess.run(
            [str(executable)],
            input=input_data,
            capture_output=True,
            text=True,
            timeout=10,
            cwd=str(project_dir)
        )

        if result.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail="C++ scheduling program failed."
            )

        return json.loads(result.stdout)

    except subprocess.TimeoutExpired:
        raise HTTPException(
            status_code=504,
            detail="C++ scheduling program timed out."
        )

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Invalid JSON received from C++ program."
        )


@app.post("/scenarios", status_code=201)
def create_scenario(request: ScenarioCreate):
    algorithm = request.algorithm.upper()

    if algorithm not in ["FCFS", "SJF", "PRIORITY", "RR", "MLFQ"]:
        raise HTTPException(
            status_code=400,
            detail="Supported algorithms are FCFS, SJF, Priority, RR and MLFQ."
        )

    try:
        return save_scenario(
            user_id=request.user_id,
            name=request.name,
            algorithm=algorithm,
            time_quantum=request.time_quantum,
            processes=[
                {
                    "pid": p.pid,
                    "arrival_time": p.arrival_time,
                    "burst_time": p.burst_time,
                }
                for p in request.processes
            ],
        )

    except pg_errors.ForeignKeyViolation:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    except psycopg2.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error."
        )


@app.get("/scenarios/user/{user_id}")
def list_user_scenarios(user_id: int):
    try:
        return get_scenarios_by_user(user_id)

    except psycopg2.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error."
        )


@app.get("/scenarios/{scenario_id}")
def get_scenario(scenario_id: int):
    try:
        scenario = get_scenario_by_id(scenario_id)

    except psycopg2.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error."
        )

    if scenario is None:
        raise HTTPException(
            status_code=404,
            detail="Scenario not found."
        )

    return scenario


@app.post("/scenarios/{scenario_id}/share")
def share_scenario(scenario_id: int):
    try:
        share_id = create_share_id(scenario_id)
    except psycopg2.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error."
        )

    if share_id is None:
        raise HTTPException(
            status_code=404,
            detail="Scenario not found."
        )

    return {"share_id": share_id}


@app.get("/share/{share_id}")
def view_shared_scenario(share_id: str):
    try:
        scenario = get_scenario_by_share_id(share_id)
    except psycopg2.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error."
        )

    if scenario is None:
        raise HTTPException(
            status_code=404,
            detail="Share link not found."
        )

    return scenario
