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

Measured performance results will be added after final testing.
