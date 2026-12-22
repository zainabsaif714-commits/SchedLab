# Process Safety Testing

## Purpose
This test verifies that child processes are created and managed safely using fork() and waitpid().

## Test Features
- Creates multiple child processes using fork().
- Reaps child processes using waitpid().
- Collects resource usage metrics using getrusage().
- Checks that no unreaped child processes remain.
- Verifies memory safety using Valgrind.

## Local Testing

### 1. Install Valgrind
```bash
sudo apt update
sudo apt install valgrind -y
```

### 2. Build the project
```bash
make clean && make
```

### 3. Run the process safety test
```bash
./process_safety
```

### 4. Run repeated tests
```bash
make process-safety-test
```

### 5. Run Valgrind memory check
```bash
make valgrind-check
```

## Expected Results
- All child processes are successfully reaped.
- No zombie processes remain.
- Resource usage metrics are collected.
- Valgrind reports zero memory leaks and zero errors.

## Continuous Integration

GitHub Actions automatically:
1. Installs Valgrind.
2. Builds all project executables.
3. Runs repeated process safety tests.
4. Runs Valgrind memory checks.

The workflow is defined in `.github/workflows/build.yml`.
