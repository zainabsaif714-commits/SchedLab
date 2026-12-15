from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from pathlib import Path
import subprocess
import json

app = FastAPI(
    title="SchedLab API",
    description="CPU Scheduling Simulator Backend",
    version="0.2.0"
)


class ProcessInput(BaseModel):
    pid: int = Field(gt=0)
    arrival_time: int = Field(ge=0)
    burst_time: int = Field(gt=0)


class ScheduleRequest(BaseModel):
    algorithm: str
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

    if request.algorithm.upper() not in ["FCFS", "SJF", "MLFQ"]:
        raise HTTPException(
            status_code=400,
            detail="Supported algorithms are FCFS, SJF and MLFQ."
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
