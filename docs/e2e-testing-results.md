# End-to-End Testing Results (Issue #56)

| Check | Result |
|---|---|
| pytest | 63 passed, 1 deprecation warning |
| FCFS, SJF, MLFQ Gantt and calculations | Passed |
| Invalid input tests | Passed |
| C++ build | Passed |
| Process safety test | Passed |
| Valgrind | 0 errors, no leaks |
| Website: Round Robin (quantum 2) | Passed |
| Website: invalid burst time 0 | Error shown, passed |
| Website: other algorithms | Not manually tested |

## Bug fixed
RR and Priority returned "Unsupported algorithm". Both are now in the C++ engine.

## Open limitation
The website has no priority input, so Priority runs with equal priorities (same order as FCFS).
