from fastapi import HTTPException


def validate_processes(processes):
    if not isinstance(processes, list) or not processes:
        raise HTTPException(
            status_code=400,
            detail="Process list cannot be empty or invalid"
        )

    for process in processes:
        if not isinstance(process, dict):
            raise HTTPException(
                status_code=400,
                detail="Invalid process details"
            )

        if "arrival_time" not in process or "burst_time" not in process:
            raise HTTPException(
                status_code=400,
                detail="Missing required process fields"
            )

        arrival = process["arrival_time"]
        burst = process["burst_time"]

        if type(arrival) is not int or arrival < 0:
            raise HTTPException(
                status_code=400,
                detail="Arrival time must be a non-negative integer"
            )

        if type(burst) is not int or burst <= 0:
            raise HTTPException(
                status_code=400,
                detail="Burst time must be a positive integer"
            )


def validate_algorithm(algorithm):
    allowed = ["fcfs", "sjf", "rr", "priority", "mlfq"]

    if not isinstance(algorithm, str) or algorithm.lower() not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid scheduling algorithm"
        )
