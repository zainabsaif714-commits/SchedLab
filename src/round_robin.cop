// Round Robin CPU Scheduling (Issue #3)
// Ready queue + custom time quantum + Gantt chart + waiting/turnaround time
#include <iostream>
#include <queue>
#include <vector>
#include <algorithm>
#include <iomanip>
using namespace std;

struct Process {
    int id, arrival, burst, remaining;
    int completion = 0, waiting = 0, turnaround = 0;
};

struct Slot {            // one block of the Gantt chart
    int id;              // -1 means CPU was idle
    int start, end;
};

int main() {
    int n, quantum;

    cout << "Enter number of processes: ";
    cin >> n;
    if (n <= 0) {
        cout << "Number of processes must be positive.\n";
        return 1;
    }

    vector<Process> p(n);
    for (int i = 0; i < n; i++) {
        cout << "Process " << i + 1 << " - enter ID, arrival time, burst time: ";
        cin >> p[i].id >> p[i].arrival >> p[i].burst;
        if (p[i].burst <= 0 || p[i].arrival < 0) {
            cout << "Invalid values.\n";
            return 1;
        }
        p[i].remaining = p[i].burst;
    }

    cout << "Enter time quantum: ";
    cin >> quantum;
    if (quantum <= 0) {
        cout << "Time quantum must be positive.\n";
        return 1;
    }

    // order processes by arrival time (stable keeps input order for ties)
    stable_sort(p.begin(), p.end(),
                [](const Process &a, const Process &b) { return a.arrival < b.arrival; });

    queue<int> ready;            // holds indexes of processes in p
    vector<Slot> gantt;
    int time = 0, next = 0, done = 0;

    while (done < n) {
        // add every process that has arrived by now
        while (next < n && p[next].arrival <= time) ready.push(next++);

        // nothing to run: CPU is idle until the next process arrives
        if (ready.empty()) {
            gantt.push_back({-1, time, p[next].arrival});
            time = p[next].arrival;
            continue;
        }

        int i = ready.front();
        ready.pop();

        int run = min(quantum, p[i].remaining);   // run one quantum (or less)
        gantt.push_back({p[i].id, time, time + run});
        time += run;
        p[i].remaining -= run;

        // processes that arrived while this one was running go first
        while (next < n && p[next].arrival <= time) ready.push(next++);

        if (p[i].remaining > 0) {
            ready.push(i);               // unfinished: back to the end of the queue
        } else {
            p[i].completion = time;      // finished
            done++;
        }
    }

    // metrics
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
         << setw(12) << "Completion" << setw(12) << "Turnaround" << "Waiting\n";
    for (auto &x : p) {
        cout << left << setw(6) << x.id << setw(10) << x.arrival << setw(8) << x.burst
             << setw(12) << x.completion << setw(12) << x.turnaround << x.waiting << "\n";
    }

    cout << fixed << setprecision(2);
    cout << "\nAverage Waiting Time    : " << totalWT / n << "\n";
    cout << "Average Turnaround Time : " << totalTAT / n << "\n";
    return 0;
}
