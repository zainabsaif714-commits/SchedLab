DROP TABLE IF EXISTS processes CASCADE;
DROP TABLE IF EXISTS scenarios CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE scenarios (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name         VARCHAR(100) NOT NULL,
    algorithm    VARCHAR(30)  NOT NULL
                 CHECK (algorithm IN ('FCFS', 'SJF', 'MLFQ')),
    time_quantum INTEGER,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
share_id     VARCHAR(32) UNIQUE
);

CREATE TABLE processes (
    id           SERIAL PRIMARY KEY,
    scenario_id  INTEGER NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
    pid          INTEGER NOT NULL CHECK (pid > 0),
    arrival_time INTEGER NOT NULL CHECK (arrival_time >= 0),
    burst_time   INTEGER NOT NULL CHECK (burst_time > 0)
);

CREATE INDEX idx_scenarios_user ON scenarios(user_id);
CREATE INDEX idx_processes_scenario ON processes(scenario_id);
