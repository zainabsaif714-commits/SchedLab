# SchedLab – CPU Scheduling Simulator

## Project Overview
SchedLab is an Operating Systems Lab semester project designed to help students understand, visualize and compare CPU scheduling algorithms.

## Team Members
- Kashmala Sajjad
- Zainab Saif
- Mubashra Fatima
- Laaiba Qureshi

## Technology Stack
- Frontend: HTML, CSS and JavaScript
- Backend: Python FastAPI
- Database: PostgreSQL
- Scheduling Core: C++
- Containerization: Docker Compose
- CI/CD: GitHub Actions

## Scheduling Algorithms
- First Come First Serve (FCFS)
- Shortest Job First (SJF)
- Shortest Remaining Time First (SRTF)
- Priority Scheduling
- Round Robin (RR)
- Multilevel Feedback Queue (MLFQ)

## Project Features
- Process input and validation
- CPU scheduling simulation
- Gantt chart visualization
- Waiting time calculation
- Turnaround time calculation
- Response time calculation
- Scheduling algorithm comparison
- Scenario management

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[Frontend - HTML CSS JavaScript]
    B --> C[FastAPI Backend]
    C --> D[C++ Scheduling Core]
    C --> E[(PostgreSQL Database)]
    D --> C
    C --> B
    F[Docker Compose] -.-> B
    F -.-> C
    F -.-> E
```


## Local Setup

Prerequisites:
- Git
- Docker
- Docker Compose

Clone the repository:

```bash
git clone https://github.com/zainabsaif714-commits/SchedLab.git
cd SchedLab
git checkout main
```

Build and start the application:

```bash
docker compose up --build
```

## Development Progress
- Sprint 1: CPU Scheduling Core
- Sprint 2: Backend and Database
- Sprint 3: Complete Application
- Sprint 4: Final Deployment and Release

## Testing
The project uses automated testing and GitHub Actions to verify code quality and functionality.

Final integration and deployment testing results will be documented after verification.

## Public Deployment
Pending final deployment.

## Release
Version 1.0 is planned after successful final testing.

## Academic Information
University of Management and Technology
Operating Systems Lab – V10

## Conclusion
SchedLab provides an interactive approach to learning CPU scheduling concepts and understanding the performance differences between scheduling algorithms.
## Scheduling Algorithms

- **FCFS:** Executes processes in their arrival order.
- **SJF:** Selects the process with the shortest burst time.
- **SRTF:** Executes the process with the shortest remaining time.
- **Priority Scheduling:** Executes processes according to priority.
- **Round Robin:** Allocates a fixed time quantum to each process.
- **MLFQ:** Uses multiple queues with different priority levels and time quantums.

## Performance Metrics

- Turnaround Time = Completion Time - Arrival Time
- Waiting Time = Turnaround Time - Burst Time
- Response Time = First Execution Time - Arrival Time


## Public Deployment

- Frontend: https://schedlab-frontend.onrender.com
- Backend: https://schedlab-backend.onrender.com

## Verified Performance Results

Performance testing was conducted on the publicly deployed SchedLab application using FCFS and Round Robin (Time Quantum = 2).

### Workload 1

Process inputs (PID, Arrival Time, Burst Time):

- P1: 1, 0, 8
- P2: 2, 0, 2
- P3: 3, 0, 2

| Metric | FCFS | Round Robin |
|---|---:|---:|
| Average Waiting Time | 6.00 | 3.33 |
| Average Turnaround Time | 10.00 | 7.33 |
| Average Response Time | 6.00 | 2.00 |
| Context Switches | 2 | 3 |

Round Robin reduced the average response time by 66.67% compared to FCFS.

### Workload 2

Process inputs (PID, Arrival Time, Burst Time):

- P1: 1, 0, 4
- P2: 2, 0, 4

| Metric | FCFS | Round Robin |
|---|---:|---:|
| Average Waiting Time | 2.00 | 3.00 |
| Average Turnaround Time | 6.00 | 7.00 |
| Average Response Time | 2.00 | 1.00 |
| Context Switches | 1 | 3 |

FCFS achieved a lower average turnaround time than Round Robin.

### Testing Conclusion

Both workloads were successfully executed on the deployed application. The results demonstrate the trade-off between response time, turnaround time and context switching in CPU scheduling.
## Application Screenshots

<img width="1160" height="1514" alt="k5" src="https://github.com/user-attachments/assets/990c9f0c-5137-4daf-9ea1-ab861721b975" />
<img width="1126" height="1526" alt="k4" src="https://github.com/user-attachments/assets/b1406fbf-ba02-45e6-bdcb-83f644f6c9d6" />
<img width="1166" height="1536" alt="k3" src="https://github.com/user-attachments/assets/1a4b3a45-4006-41dd-92d4-1a1559a00fa4" />
<img width="1148" height="1526" alt="k2" src="https://github.com/user-attachments/assets/bb6f563e-7d3e-4026-b37b-d35057353d69" />
<img width="1332" height="1520" alt="k1" src="https://github.com/user-attachments/assets/366a12fb-eb24-4cf4-8faa-702a515f9aea" />
