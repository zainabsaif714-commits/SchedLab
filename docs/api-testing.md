# SchedLab - API Testing and Documentation

## Sprint 2: Backend and Database

Prepared by: Kashmala Sajjad
Issue: #16

## Objective

To test the FastAPI backend, CPU scheduling
algorithms and database integration.

## Planned API Endpoints

- GET /health - Check server status.
- POST /schedule - Execute scheduling algorithms.
- POST /register - Register a new user.
- POST /login - Authenticate a user.

## Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| TC01 | Valid process input | Scheduling results returned |
| TC02 | Negative burst time | Validation error |
| TC03 | Empty process list | Error message |
| TC04 | Invalid algorithm | Request rejected |
| TC05 | Valid login | Authentication successful |
| TC06 | Invalid login | Access denied |
| TC07 | Save scheduling results | Database record created |

## Scheduling Algorithms

- First Come First Serve (FCFS)
- Shortest Job First (SJF)
- Round Robin (RR)
- Priority Scheduling
- Multilevel Feedback Queue (MLFQ)

## Expected Output

- Gantt chart
- Completion time
- Waiting time
- Turnaround time
- Average waiting time
- Average turnaround time

## Testing Method

API endpoints will be tested using FastAPI
Swagger UI at /docs.

## Current Status

Test cases prepared. Execution is pending
backend and database integration.

Endpoint names will be confirmed after
backend implementation.
