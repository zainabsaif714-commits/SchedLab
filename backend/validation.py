from fastapi import HTTPException


def validate_processes(processes):
    if not processes:
        raise HTTPException(
            status_code=400,
            detail="Process list cannot be empty"
        )

    for process in processes:
        if process["arrival_time"] < 0:
            raise HTTPException(
                status_code=400,
                detail="Arrival time cannot be negative"
            )

        if process["burst_time"] <= 0:
            raise HTTPException(
                status_code=400,
                detail="Burst time must be positive"
            )


def validate_algorithm(algorithm):
    allowed = [
        "FCFS", "SJF", "SRTF",
        "RR", "PRIORITY", "MLFQ"
    ]

    if algorithm.upper() not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid scheduling algorithm"
        )
