// Priority Scheduling, non-preemptive (Issue #4)
// Smaller priority number = higher priority
#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

struct Process {
    int id, arrival, burst, priority;
    int completion = 0, waiting = 0, turnaround = 0;
    bool finished = false;
};

struct Slot {
    int id;              // -1 means idle
    int start, end;
};

int main() {
    int n;

    cout << "Enter number of processes: ";
    cin >> n;
    if (n <= 0) {
        cout << "Number of processes must be positive.\n";
        return 1;
    }

    vector<Process> p(n);
    for (int i = 0; i < n; i++) {
        cout << "Process " << i + 1
             << " - enter ID, arrival time, burst time, priority: ";
        cin >> p[i].id >> p[i].arrival >> p[i].burst >> p[i].priority;
        if (p[i].burst <= 0 || p[i].arrival < 0) {
            cout << "Invalid values.\n";
            return 1;
        }
    }

    vector<Slot> gantt;
    int time = 0, done = 0;

    while (done < n) {
        // pick the arrived, unfinished process with the best (smallest) priority number
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (p[i].finished || p[i].arrival > time) continue;
            if (best == -1 ||
                p[i].priority < p[best].priority ||
                (p[i].priority == p[best].priority && p[i].arrival < p[best].arrival)) {
                best = i;
            }
        }

        // no process has arrived yet: jump to the earliest next arrival
        if (best == -1) {
            int nextArrival = -1;
            for (int i = 0; i < n; i++)
                if (!p[i].finished && (nextArrival == -1 || p[i].arrival < nextArrival))
                    nextArrival = p[i].arrival;
            gantt.push_back({-1, time, nextArrival});
            time = nextArrival;
            continue;
        }

        // run the chosen process until it completes (non-preemptive)
        gantt.push_back({p[best].id, time, time + p[best].burst});
        time += p[best].burst;
        p[best].completion = time;
        p[best].finished = true;
        done++;
    }

    double totalWT = 0, totalTAT = 0;
    for (auto &x : p) {
        x.turnaround = x.completion - x.arrival;
        x.waiting = x.turnaround - x.burst;
        totalWT += x.waiting;
        totalTAT += x.turnaround;
    }

    cout << "\nGantt Chart:\n";
    cout << gantt[0].start;
    for (auto &g : gantt) {
        if (g.id == -1) cout << " |Idle| ";
        else            cout << " |P" << g.id << "| ";
        cout << g.end;
    }
    cout << "\n\n";

    cout << left << setw(6) << "PID" << setw(10) << "Arrival" << setw(8) << "Burst"
         << setw(10) << "Priority" << setw(12) << "Completion"
         << setw(12) << "Turnaround" << "Waiting\n";
    for (auto &x : p) {
        cout << left << setw(6) << x.id << setw(10) << x.arrival << setw(8) << x.burst
             << setw(10) << x.priority << setw(12) << x.completion
             << setw(12) << x.turnaround << x.waiting << "\n";
    }

    cout << fixed << setprecision(2);
    cout << "\nAverage Waiting Time    : " << totalWT / n << "\n";
    cout << "Average Turnaround Time : " << totalTAT / n << "\n";
    return 0;
}
