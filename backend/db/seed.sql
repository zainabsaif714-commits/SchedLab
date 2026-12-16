INSERT INTO users (username, email, password_hash) VALUES
 ('alice', 'alice@example.com', 'hashed_pw_1'),
 ('bob',   'bob@example.com',   'hashed_pw_2');

INSERT INTO scenarios (user_id, name, algorithm, time_quantum) VALUES
 (1, 'FCFS Basic Test', 'FCFS', NULL),
 (1, 'SJF Demo',        'SJF',  NULL),
 (2, 'MLFQ Example',    'MLFQ', 4);

INSERT INTO processes (scenario_id, pid, arrival_time, burst_time) VALUES
 (1, 1, 0, 5), (1, 2, 1, 3), (1, 3, 2, 8),
 (2, 1, 0, 4), (2, 2, 1, 5), (2, 3, 2, 2),
 (3, 1, 0, 6), (3, 2, 1, 4), (3, 3, 2, 3);
